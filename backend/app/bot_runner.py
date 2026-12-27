import asyncio
from aiogram import Bot, Dispatcher, types
from aiogram.filters import CommandStart
from aiogram.utils.keyboard import InlineKeyboardBuilder
from app.config import settings

async def main():
    if not settings.bot_token:
        raise RuntimeError("Set BOT_TOKEN in backend/.env before starting the bot.")
    bot=Bot(settings.bot_token)
    dp=Dispatcher()

    @dp.message(CommandStart())
    async def start(message: types.Message):
        builder=InlineKeyboardBuilder()
        builder.button(text="Open SHADOW FILES", web_app=types.WebAppInfo(url=settings.webapp_url))
        await message.answer(
            "🕵️ SHADOW FILES\\n\\nYour next case is waiting. Open the investigation desk to begin.",
            reply_markup=builder.as_markup()
        )

    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
