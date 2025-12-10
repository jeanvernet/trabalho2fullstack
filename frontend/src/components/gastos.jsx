import React, { useState, useEffect } from 'react';
import axios from 'axios';

function GastosForm() {
  const [descricao, setDescricao] = useState('');
  const [valorOriginal, setValorOriginal] = useState('');
  const [moedaOriginal, setMoedaOriginal] = useState('USD');
  const [valorBRL, setValorBRL] = useState('');
  const [data, setData] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState('');

  // Buscar categorias do backend
  useEffect(() => {
    axios.get('http://localhost:5001/api/categorias')
      .then(res => {
        setCategorias(res.data);
        if(res.data.length > 0) setCategoriaId(res.data[0].id);
      })
      .catch(err => console.error(err));
  }, []);

  const handleConvert = async () => {
    try {
      const res = await axios.get(`http://localhost:5001/api/convert?valor=${valorOriginal}&moeda=${moedaOriginal}`);
      setValorBRL(res.data.valor_brl);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/gastos', {
        descricao,
        valor_original: parseFloat(valorOriginal),
        moeda_original: moedaOriginal,
        valor_brl: parseFloat(valorBRL),
        data,
        categoria_id: categoriaId
      });
      alert('Gasto criado!');
      setDescricao('');
      setValorOriginal('');
      setValorBRL('');
      setData('');
    } catch (err) {
      console.error(err);
      alert('Erro ao criar gasto');
    }
  };

  return (
    <div>
      <h2>Cadastro de Gasto</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Descrição" value={descricao} onChange={e => setDescricao(e.target.value)} required />
        <input type="number" placeholder="Valor" value={valorOriginal} onChange={e => setValorOriginal(e.target.value)} required />
        <select value={moedaOriginal} onChange={e => setMoedaOriginal(e.target.value)}>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="JPY">JPY</option>
          <option value="BRL">BRL</option>
        </select>
        <button type="button" onClick={handleConvert}>Converter para BRL</button>
        <input type="number" placeholder="Valor em BRL" value={valorBRL} readOnly />

        <select value={categoriaId} onChange={e => setCategoriaId(e.target.value)}>
          {categorias.map(cat => <option key={cat.id} value={cat.id}>{cat.nome}</option>)}
        </select>

        <input type="date" value={data} onChange={e => setData(e.target.value)} required />
        <button type="submit">Salvar</button>
      </form>
    </div>
  );
}

export default GastosForm;
