CASES = {
    "case_001": {
        "id": "case_001",
        "title": {"uk": "Зникнення в готелі Аврора", "en": "The Aurora Hotel Disappearance"},
        "subtitle": {"uk": "Справа №001 • Перша справа", "en": "Case #001 • First investigation"},
        "difficulty": "easy",
        "type": "fictional",
        "duration": "10–15 min",
        "intro": {
            "uk": "Під час нічної грози власник готелю «Аврора» Еліас Восс зник зі свого кабінету. Двері були замкнені, вікно відчинене, а з приватного архіву зникла частина старовинних документів. Поліція не знайшла слідів злому. Вам доручили з'ясувати, що сталося.",
            "en": "During a night storm, Aurora Hotel owner Elias Voss vanished from his office. The door was locked, the window was open, and several historic documents disappeared from the private archive. Police found no sign of forced entry. You have been asked to discover what happened."
        },
        "locations": [
            {"id":"office","name":{"uk":"Кабінет власника","en":"Owner's office"},"description":{"uk":"Темний кабінет із письмовим столом, сейфом і виходом до коридору.","en":"A dark office with a desk, a safe, and a door to the corridor."}},
            {"id":"archive","name":{"uk":"Приватний архів","en":"Private archive"},"description":{"uk":"Кімната зі старими реєстрами, документами та металевими шафами.","en":"A room of old ledgers, documents, and metal cabinets."}},
            {"id":"lobby","name":{"uk":"Головний хол","en":"Main lobby"},"description":{"uk":"Стійка реєстрації, журнал гостей і службовий дзвінок.","en":"Reception desk, guest register, and service bell."}}
        ],
        "suspects": [
            {"id":"mara","name":"Мара Вейл","role":{"uk":"Керівниця готелю","en":"Hotel manager"},"description":{"uk":"Контролювала персонал і мала службовий доступ до архіву.","en":"Managed the staff and had service access to the archive."}},
            {"id":"leon","name":"Леон Гарт","role":{"uk":"Нічний портьє","en":"Night porter"},"description":{"uk":"Чергував у холі та стверджує, що не залишав стійку.","en":"Was on duty in the lobby and claims he never left the desk."}},
            {"id":"adrian","name":"Едріан Кросс","role":{"uk":"Гість готелю","en":"Hotel guest"},"description":{"uk":"Колекціонер, який цікавився історією будівлі.","en":"A collector who had shown interest in the building's history."}}
        ],
        "evidence": [
            {"id":"brass_key","location":"office","title":{"uk":"Латунний ключ","en":"Brass key"},"description":{"uk":"На ключі є свіжа подряпина та слід темно-синьої фарби. Такий самий ключ видавали керівниці для службових приміщень.","en":"The key has a fresh scratch and a trace of dark blue paint. An identical key was issued to the manager for staff-only rooms."}},
            {"id":"altered_register","location":"lobby","title":{"uk":"Змінений журнал","en":"Altered register"},"description":{"uk":"На сторінці журналу стерто запис про відвідувача архіву. Під косим світлом проступають ініціали M.V.","en":"An archive visitor entry has been erased. Under angled light, the initials M.V. are still visible."}},
            {"id":"shipping_label","location":"archive","title":{"uk":"Уривок поштової етикетки","en":"Torn shipping label"},"description":{"uk":"На підлозі знайдено етикетку від посилки до приватного покупця антикварних документів. Чорнило збігається з ручкою на столі керівниці.","en":"A torn label addressed to a private buyer of antique documents was found on the floor. Its ink matches the pen on the manager's desk."}},
            {"id":"wet_footprints","location":"office","title":{"uk":"Мокрі сліди","en":"Wet footprints"},"description":{"uk":"Сліди ведуть від вікна до столу, але не продовжуються назовні. Вода потрапила на підлогу з мокрого плаща, а не з вулиці.","en":"The prints lead from the window to the desk but do not continue outside. The water came from a wet coat, not from outdoors."}},
            {"id":"guest_receipt","location":"lobby","title":{"uk":"Чек гостя","en":"Guest receipt"},"description":{"uk":"Чек підтверджує, що Едріан Кросс перебував у барі готелю під час зникнення.","en":"A receipt confirms Adrian Cross was in the hotel bar during the disappearance."}},
            {"id":"service_lift_log","location":"archive","title":{"uk":"Журнал службового ліфта","en":"Service lift log"},"description":{"uk":"Ліфтом скористалися з карткою керівниці після опівночі. Запис збігається з часом зникнення документів.","en":"The service lift was used with the manager's card after midnight. The timestamp matches the disappearance of the documents."}}
        ],
        "interviews": [
            {"id":"mara_statement","suspect_id":"mara","name":"Мара Вейл","text":{"uk":"Я була у своєму кабінеті й готувала звіт. Пана Восса не бачила після вечері. До архіву я не заходила.","en":"I was in my office preparing a report. I did not see Mr Voss after dinner. I never went into the archive."}},
            {"id":"leon_statement","suspect_id":"leon","name":"Леон Гарт","text":{"uk":"Я чув дзвінок зі службового ліфта, але вирішив, що це прибиральники. Гостя Кросса бачив у барі майже всю ніч.","en":"I heard the service lift bell, but assumed it was housekeeping. I saw Mr Cross in the bar for most of the night."}},
            {"id":"adrian_statement","suspect_id":"adrian","name":"Едріан Кросс","text":{"uk":"Так, я колекціонер. Але того вечора я не залишав бар. Мене цікавили історичні зали, а не документи з архіву.","en":"Yes, I am a collector. But I did not leave the bar that evening. I was interested in the historic rooms, not the archive documents."}}
        ],
        "answer_options": {
            "culprits": [{"id":"mara","label":"Мара Вейл"},{"id":"leon","label":"Леон Гарт"},{"id":"adrian","label":"Едріан Кросс"}],
            "motives": [
                {"id":"hide_theft","label":{"uk":"Приховати продаж історичних документів","en":"Conceal the sale of historic documents"}},
                {"id":"revenge","label":{"uk":"Помститися власнику","en":"Take revenge on the owner"}},
                {"id":"ransom","label":{"uk":"Вимагати викуп","en":"Demand a ransom"}}
            ]
        },
        "solution": {"culprit":"mara","motive":"hide_theft","required_evidence":["brass_key","altered_register","shipping_label","service_lift_log"]},
        "rewards": {"coins":100,"xp":50,"reputation":10}
    }
}
