"""A small REAL SQLite knowledge base (topics and age-sensitive guidance)."""
import os
import sqlite3
from pathlib import Path
from typing import Optional

DEFAULT_TOPICS = [
    ("doctor", "Дәрігерге бару", "Поход к врачу", 3, 9,
     "Балаға дәрігердің көмектесетінін, сұрақ қойып, ата-анасымен бірге бола алатынын түсіндір. Қорқынышты жоққа шығарма.",
     "Помоги назвать чувства и попросить поддержки у взрослого. Не обещай, что любое лечение безболезненно."),
    ("friends", "Достармен ренжісу", "Ссора с друзьями", 3, 9,
     "Достардың сезімін тыңдауды, кешірім сұрауды және келісе білуді көрсет.",
     "Покажи способ поговорить с другом и мирно решить конфликт."),
    ("kindergarten", "Балабақшадағы алғашқы күн", "Первый день в садике", 3, 7,
     "Жаңа ортада қобалжу қалыпты екенін, тәрбиеші мен ата-ана қолдайтынын көрсет.",
     "Помоги справиться с тревогой разлуки без ложных обещаний."),
    ("sleep", "Ұйқыға дайындалу", "Режим дня и сон", 3, 9,
     "Жайлы ұйқы рәсімі, жұмсақ қарым-қатынас және тыныш кеш туралы болсын.",
     "Покажи мягкий вечерний ритуал без пугающих наказаний."),
    ("sharing", "Ойыншықпен бөлісу", "Делиться игрушками", 3, 7,
     "Жеке шекараны құрметтеу, кезек күту, келісім жасау туралы әңгімеле.",
     "Покажи, как договариваться и уважать чужие вещи и границы."),
    ("courage", "Жаңа нәрседен қорқу", "Страх нового", 3, 9,
     "Балаға шағын қадамдар арқылы үйренуге және сенімді ересектен көмек сұрауға болатынын көрсет.",
     "Покажи маленькие безопасные шаги и поддержку взрослых."),
]


def db_path() -> str:
    return os.getenv("DB_PATH", "./data/qadamkids.db")


def connect():
    path = db_path()
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(path)
    con.row_factory = sqlite3.Row
    return con


def init_db() -> None:
    with connect() as con:
        con.execute("""CREATE TABLE IF NOT EXISTS topics (
            key TEXT PRIMARY KEY,
            label_kk TEXT NOT NULL,
            label_ru TEXT NOT NULL,
            min_age INTEGER NOT NULL,
            max_age INTEGER NOT NULL,
            guidance_kk TEXT NOT NULL,
            guidance_ru TEXT NOT NULL
        )""")
        con.executemany("""INSERT OR IGNORE INTO topics
            (key,label_kk,label_ru,min_age,max_age,guidance_kk,guidance_ru)
            VALUES (?,?,?,?,?,?,?)""", DEFAULT_TOPICS)


def list_topics() -> list[dict]:
    init_db()
    with connect() as con:
        return [dict(r) for r in con.execute("SELECT key,label_kk,label_ru,min_age,max_age FROM topics ORDER BY key")]


def find_topic(key: str, age: int) -> Optional[dict]:
    init_db()
    with connect() as con:
        row = con.execute("SELECT * FROM topics WHERE key=? AND ? BETWEEN min_age AND max_age", (key, age)).fetchone()
        return dict(row) if row else None
