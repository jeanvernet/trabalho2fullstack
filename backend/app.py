from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
import os
import requests
from dotenv import load_dotenv

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})

DB_FILE = 'finance.db'

# Carregar .env
load_dotenv()
API_KEY = os.getenv("API_KEY")

# -----------------------------------------
# Inicializar banco
# -----------------------------------------
def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS categorias (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            user_id INTEGER NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gastos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            descricao TEXT NOT NULL,
            valor_original REAL NOT NULL,
            moeda_original TEXT NOT NULL,
            valor_brl REAL NOT NULL,
            info_parcela TEXT,
            data TEXT NOT NULL,
            user_id INTEGER NOT NULL,
            categoria_id INTEGER NOT NULL,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(categoria_id) REFERENCES categorias(id)
        )
    ''')

    conn.commit()
    conn.close()
    print("Banco inicializado!")

# -----------------------------------------
# Criar usuário padrão
# -----------------------------------------
def create_default_user():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    username = "admin"
    password = "123"
    password_hash = generate_password_hash(password)

    cursor.execute("SELECT id FROM users WHERE username=?", (username,))
    exists = cursor.fetchone()

    if not exists:
        cursor.execute(
            "INSERT INTO users (username, password_hash) VALUES (?, ?)",
            (username, password_hash)
        )
        conn.commit()
        print("Usuário padrão criado: admin / 123")

    conn.close()

# -----------------------------------------
# Inicializar banco e usuário padrão
# -----------------------------------------
if not os.path.exists(DB_FILE):
    init_db()
    create_default_user()

# -----------------------------------------
# LOGIN
# -----------------------------------------
@app.route('/auth/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'erro': 'Usuário e senha obrigatórios'}), 400

    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute('SELECT id, password_hash FROM users WHERE username=?', (username,))
    user = cursor.fetchone()
    conn.close()

    if user and check_password_hash(user[1], password):
        return jsonify({'user_id': user[0], 'username': username}), 200

    return jsonify({'erro': 'Usuário ou senha inválidos'}), 401

# -----------------------------------------
# Categorias
# -----------------------------------------
@app.route('/api/categorias', methods=['GET', 'POST'])
def categorias():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    if request.method == 'GET':
        cursor.execute('SELECT id, nome FROM categorias')
        data = [{'id': r[0], 'nome': r[1]} for r in cursor.fetchall()]
        conn.close()
        return jsonify(data)

    nome = request.json['nome']
    cursor.execute('INSERT INTO categorias (nome, user_id) VALUES (?, ?)', (nome, 1))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Categoria criada!'}), 201

# -----------------------------------------
# Função para converter moeda
# -----------------------------------------
def converter_para_brl(valor_original, moeda_original):
    if moeda_original.upper() != 'BRL':
        try:
            url = 'https://v6.exchangerate-api.com/v6/bc4293db6ecf333a13afd48b/latest/USD'
            params = {
                'from': moeda_original,
                'to': 'BRL',
                'amount': valor_original,
                'apikey': API_KEY
            }
            res = requests.get(url, params=params)
            res.raise_for_status()
            valor_brl = res.json().get('result', valor_original)
        except Exception as e:
            print(f"Erro ao converter moeda: {e}")
            valor_brl = valor_original
    else:
        valor_brl = valor_original
    return round(valor_brl, 2)

# -----------------------------------------
# Gastos
# -----------------------------------------
@app.route('/api/gastos', methods=['GET', 'POST', 'DELETE'])
def gastos():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    if request.method == 'GET':
        cursor.execute('''
            SELECT g.id, g.descricao, g.valor_original, g.moeda_original,
                   g.valor_brl, g.data, c.nome as categoria_nome
            FROM gastos g
            JOIN categorias c ON g.categoria_id = c.id
        ''')
        data = [
            {
                'id': r[0],
                'descricao': r[1],
                'valor_original': r[2],
                'moeda_original': r[3],
                'valor_brl': r[4],
                'data': r[5],
                'categoria_nome': r[6]
            }
            for r in cursor.fetchall()
        ]
        conn.close()
        return jsonify(data)

    if request.method == 'POST':
        data_req = request.json
        valor_original = data_req['valor_original']
        moeda_original = data_req['moeda_original']
        valor_brl = converter_para_brl(valor_original, moeda_original)

        cursor.execute('''
            INSERT INTO gastos 
            (descricao, valor_original, moeda_original, valor_brl, info_parcela, data, user_id, categoria_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data_req['descricao'],
            valor_original,
            moeda_original,
            valor_brl,
            '',
            data_req['data'],
            1,
            data_req['categoria_id']
        ))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Gasto criado!'}), 201

    # DELETE para apagar todos os gastos
    if request.method == 'DELETE':
        cursor.execute('DELETE FROM gastos')
        conn.commit()
        conn.close()
        return jsonify({'message': 'Todos os gastos foram apagados'}), 200

# -----------------------------------------
# Rodar servidor
# -----------------------------------------
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
