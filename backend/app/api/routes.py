import json, uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.database import db
from app.security import current_player, create_access_token, validate_telegram_init_data
from app.config import settings
from app.seed.cases import CASES

router = APIRouter(prefix="/api")

class TelegramAuth(BaseModel):
    init_data: str

class SubmitAnswer(BaseModel):
    culprit_id: str
    motive_id: str
    evidence_ids: list[str] = Field(default_factory=list)

def player_payload(row):
    return {"id":row[0], "username":row[1], "first_name":row[2], "language":row[3], "xp":row[4], "reputation":row[5], "coins":row[6]}

def ensure_player(telegram_user=None, demo=False):
    pid = f"demo_{uuid.uuid4().hex[:12]}" if demo else str(telegram_user["id"])
    username = "Detective" if demo else telegram_user.get("username","")
    first_name = "New Detective" if demo else telegram_user.get("first_name","Detective")
    language = "uk" if demo else ("en" if telegram_user.get("language_code") == "en" else "uk")
    with db() as conn:
        cur = conn.cursor()
        cur.execute("SELECT id, username, first_name, language, xp, reputation, coins FROM players WHERE id=?", (pid,))
        row = cur.fetchone()
        if not row:
            cur.execute("INSERT INTO players (id, telegram_id, username, first_name, language) VALUES (?,?,?,?,?)",
                        (pid, None if demo else pid, username, first_name, language))
            cur.execute("SELECT id, username, first_name, language, xp, reputation, coins FROM players WHERE id=?", (pid,))
            row = cur.fetchone()
    return player_payload(row)

@router.post("/auth/demo")
def demo_login():
    if not settings.demo_mode:
        raise HTTPException(403, "Demo mode is disabled")
    player = ensure_player(demo=True)
    return {"access_token":create_access_token(player["id"]), "player":player}

@router.post("/auth/telegram")
def telegram_login(body: TelegramAuth):
    tg_user = validate_telegram_init_data(body.init_data)
    player = ensure_player(telegram_user=tg_user)
    return {"access_token":create_access_token(player["id"]), "player":player}

@router.get("/profile")
def profile(pid: str = Depends(current_player)):
    with db() as conn:
        cur=conn.cursor()
        cur.execute("SELECT id, username, first_name, language, xp, reputation, coins FROM players WHERE id=?", (pid,))
        row=cur.fetchone()
    if not row: raise HTTPException(404,"Player not found")
    p=player_payload(row)
    p["rank"] = rank_for(p["xp"])
    return p

def rank_for(xp):
    ranks=[(0,"Trainee"),(100,"Junior Detective"),(300,"Detective"),(700,"Senior Detective"),(1400,"Inspector"),(2500,"Commissioner"),(5000,"Legend")]
    return next(name for threshold,name in reversed(ranks) if xp>=threshold)

@router.get("/cases")
def list_cases(pid: str = Depends(current_player)):
    return [{"id":c["id"],"title":c["title"],"subtitle":c["subtitle"],"difficulty":c["difficulty"],"type":c["type"],"duration":c["duration"]} for c in CASES.values()]

@router.get("/cases/{case_id}")
def get_case(case_id: str, pid: str = Depends(current_player)):
    c=CASES.get(case_id)
    if not c: raise HTTPException(404,"Case not found")
    # Canonical solution is deliberately excluded.
    return {k:v for k,v in c.items() if k != "solution"}

@router.post("/cases/{case_id}/start")
def start_case(case_id: str, pid: str = Depends(current_player)):
    if case_id not in CASES: raise HTTPException(404,"Case not found")
    with db() as conn:
        cur=conn.cursor()
        cur.execute("INSERT INTO investigations (player_id,case_id) VALUES (?,?) ON CONFLICT(player_id,case_id) DO NOTHING",(pid,case_id))
        cur.execute("SELECT status,collected_evidence FROM investigations WHERE player_id=? AND case_id=?",(pid,case_id))
        row=cur.fetchone()
    return {"status":row[0],"collected_evidence":json.loads(row[1] or "[]")}

@router.post("/cases/{case_id}/evidence/{evidence_id}")
def collect_evidence(case_id: str, evidence_id: str, pid: str = Depends(current_player)):
    c=CASES.get(case_id)
    if not c: raise HTTPException(404,"Case not found")
    if evidence_id not in [e["id"] for e in c["evidence"]]: raise HTTPException(404,"Evidence not found")
    with db() as conn:
        cur=conn.cursor()
        cur.execute("SELECT collected_evidence,status FROM investigations WHERE player_id=? AND case_id=?",(pid,case_id))
        row=cur.fetchone()
        if not row: raise HTTPException(409,"Start the case first")
        if row[1]=="completed": return {"collected_evidence":json.loads(row[0]),"already_completed":True}
        collected=json.loads(row[0] or "[]")
        if evidence_id not in collected: collected.append(evidence_id)
        cur.execute("UPDATE investigations SET collected_evidence=? WHERE player_id=? AND case_id=?",(json.dumps(collected),pid,case_id))
    return {"collected_evidence":collected}

@router.post("/cases/{case_id}/submit")
def submit_case(case_id: str, body: SubmitAnswer, pid: str = Depends(current_player)):
    c=CASES.get(case_id)
    if not c: raise HTTPException(404,"Case not found")
    with db() as conn:
        cur=conn.cursor()
        cur.execute("SELECT status,collected_evidence FROM investigations WHERE player_id=? AND case_id=?",(pid,case_id))
        row=cur.fetchone()
        if not row: raise HTTPException(409,"Start the case first")
        if row[0]=="completed": raise HTTPException(409,"Case already completed")
        collected=set(json.loads(row[1] or "[]"))
        solution=c["solution"]
        correct_culprit=body.culprit_id==solution["culprit"]
        correct_motive=body.motive_id==solution["motive"]
        required=set(solution["required_evidence"])
        submitted=set(body.evidence_ids)
        valid_submitted=submitted.intersection(collected)
        evidence_score=len(required.intersection(valid_submitted))
        correct=correct_culprit and correct_motive and required.issubset(valid_submitted)
        if correct:
            reward=c["rewards"]
            cur.execute("UPDATE players SET xp=xp+?, reputation=reputation+?, coins=coins+? WHERE id=?",
                        (reward["xp"],reward["reputation"],reward["coins"],pid))
            cur.execute("UPDATE investigations SET status='completed',completed_at=?,score=100 WHERE player_id=? AND case_id=?",
                        (datetime.now(timezone.utc).isoformat(),pid,case_id))
            return {"correct":True,"message":"Case solved.","score":100,"rewards":reward,
                    "explanation":{"uk":"Мара використала службовий доступ, стерла запис у журналі та підготувала відправлення викрадених документів. Журнал ліфта підтверджує її пересування.","en":"Mara used her staff access, erased the register entry, and prepared the stolen documents for shipment. The lift log confirms her movements."}}
        return {"correct":False,"message":"The evidence does not support this conclusion yet.","score":min(90,evidence_score*15 + (20 if correct_culprit else 0) + (10 if correct_motive else 0)),
                "feedback":{"uk":"Перевірте, чи зібрані всі ключові докази та чи узгоджується мотив із хронологією.","en":"Check whether you collected all key evidence and whether the motive fits the timeline."}}


@router.get("/archive")
def get_archive(pid: str = Depends(current_player)):
    with db() as conn:
        cur = conn.cursor()
        cur.execute(
            """SELECT case_id, completed_at, score
               FROM investigations
               WHERE player_id=? AND status='completed'
               ORDER BY completed_at DESC""",
            (pid,)
        )
        rows = cur.fetchall()

    archive = []

    for case_id, completed_at, score in rows:
        case = CASES.get(case_id)
        if not case:
            continue

        archive.append({
            "id": case_id,
            "title": case["title"],
            "subtitle": case["subtitle"],
            "completed_at": completed_at,
            "score": score,
            "rewards": case["rewards"]
        })

    return archive

@router.get("/health")
def health():
    return {"status":"ok","service":"shadow-files"}
