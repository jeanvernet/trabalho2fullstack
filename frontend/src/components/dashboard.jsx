import React, { useEffect, useState } from 'react';
import { getCategorias, getGastos, createGasto } from '../api';

function Dashboard({ user }) {
  const [categorias, setCategorias] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [novaDescricao, setNovaDescricao] = useState('');
  const [novoValor, setNovoValor] = useState('');
  const [categoriaId, setCategoriaId] = useState('');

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
      moeda_original: 'BRL',
      data: new Date().toISOString().split('T')[0],
      categoria_id: categoriaId
    });
    setNovaDescricao('');
    setNovoValor('');
    fetchGastos();
  };

  return (
    <div className="container mt-4">
      <h3>Olá, {user.username}</h3>

      <div className="my-3">
        <h5>Categorias</h5>
        <ul>
          {categorias.map(c => <li key={c.id}>{c.nome}</li>)}
        </ul>
      </div>

      <div className="my-3">
        <h5>Adicionar Gasto</h5>
        <input
          className="form-control my-1"
          placeholder="Descrição"
          value={novaDescricao}
          onChange={e => setNovaDescricao(e.target.value)}
        />
        <input
          className="form-control my-1"
          placeholder="Valor"
          type="number"
          value={novoValor}
          onChange={e => setNovoValor(e.target.value)}
        />
        <select
          className="form-select my-1"
          value={categoriaId}
          onChange={e => setCategoriaId(e.target.value)}
        >
          {categorias.map(c => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        <button className="btn btn-success my-1" onClick={handleAddGasto}>Adicionar Gasto</button>
      </div>

      <div className="my-3">
        <h5>Gastos</h5>
        <ul>
          {gastos.map(g => (
            <li key={g.id}>{g.descricao} - {g.valor_original} {g.moeda_original} - {g.categoria_nome}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
