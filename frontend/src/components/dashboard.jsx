import React, { useEffect, useState } from 'react';
import { getCategorias, getGastos, createGasto } from '../api';
import './dashboard.css';

function Dashboard({ user }) {
  const [categorias, setCategorias] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [novaDescricao, setNovaDescricao] = useState('');
  const [novoValor, setNovoValor] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [moeda, setMoeda] = useState('BRL');

  useEffect(() => {
    fetchCategorias();
    fetchGastos();
  }, []);

  const fetchCategorias = async () => {
    const res = await getCategorias();
    setCategorias(res.data);
    if (res.data.length > 0) setCategoriaId(res.data[0].id);
  };

  const fetchGastos = async () => {
    const res = await getGastos();
    setGastos(res.data);
  };

  const handleAddGasto = async () => {
    if (!novaDescricao || !novoValor || !categoriaId) return;
    await createGasto({
      descricao: novaDescricao,
      valor_original: parseFloat(novoValor),
      moeda_original: moeda,
      data: new Date().toISOString().split('T')[0],
      categoria_id: categoriaId
    });
    setNovaDescricao('');
    setNovoValor('');
    fetchGastos();
  };

  return (
    <div className="dashboard-container">
      <div className="header">
        <img 
          src="https://img.icons8.com/fluency/48/000000/us-dollar-circled.png" 
          alt="Logo" 
          className="logo"
        />
        <h2 className="title">Olá, {user.username}</h2>
      </div>

      <div className="card">
        <h3 className="section-title">
          <a href="http://localhost:3000/categorias" className="link">Categorias</a>
        </h3>
        <ul className="list">
          {categorias.map(c => <li key={c.id}>{c.nome}</li>)}
        </ul>
      </div>

      <div className="card">
        <h3 className="section-title">Adicionar Gasto</h3>
        <input 
          className="input" 
          placeholder="Descrição" 
          value={novaDescricao} 
          onChange={e => setNovaDescricao(e.target.value)} 
        />
        <input 
          className="input" 
          placeholder="Valor" 
          type="number" 
          value={novoValor} 
          onChange={e => setNovoValor(e.target.value)} 
        />
        <select className="input" value={moeda} onChange={e => setMoeda(e.target.value)}>
          <option value="BRL">BRL</option>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="JPY">JPY</option>
          <option value="GBP">GBP</option>
        </select>
        <select className="input" value={categoriaId} onChange={e => setCategoriaId(e.target.value)}>
          {categorias.map(c => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        <button className="add-btn" onClick={handleAddGasto}>Adicionar Gasto</button>
      </div>

      <div className="card">
        <h3 className="section-title">Gastos</h3>
        <ul className="list">
          {gastos.map(g => (
            <li key={g.id}>
              {g.descricao} - {g.valor_original} {g.moeda_original} → {g.valor_brl.toFixed(2)} BRL - {g.categoria_nome}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
