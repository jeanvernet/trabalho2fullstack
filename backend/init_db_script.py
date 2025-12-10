import sqlite3
import os
from werkzeug.security import generate_password_hash

DB_FILE = 'finance.db'

if os.path.exists(DB_FILE):
    os.remove(DB_FILE)

conn = sqlite3.connect(DB_FILE)
cursor = conn.cursor()

cursor.execute('''CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
)''')

cursor.execute('''CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    UNIQUE(nome, user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
)''')

cursor.execute('''CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    data TEXT NOT NULL,
    valor_original REAL NOT NULL,
    moeda_original TEXT NOT NULL,
    valor_brl REAL NOT NULL,
    info_parcela TEXT,
    user_id INTEGER NOT NULL,
    categoria_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT
)''')

# Usuário padrão
default_user = 'bruno'
default_pass = '123'
cursor.execute('INSERT INTO users (username, password_hash) VALUES (?, ?)', 
               (default_user, generate_password_hash(default_pass)))
user_id = cursor.lastrowid

categorias_padrao = ["Alimentação", "Locomoção", "Casa", "Lazer", "Despesas inesperadas", "Parcelas/Crédito", "Outros/Indefinível"]
for cat in categorias_padrao:
    cursor.execute('INSERT INTO categorias (nome, user_id) VALUES (?, ?)', (cat, user_id))

conn.commit()
conn.close()
print("Banco de dados inicializado com sucesso!")
