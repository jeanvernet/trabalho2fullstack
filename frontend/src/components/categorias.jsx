import React, { useEffect, useState } from 'react';
import { getCategorias, createCategoria } from '../api';

function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [novoNome, setNovoNome] = useState('');

  useEffect(() => {
    fetchCategorias();
  }, []);

  const fetchCategorias = async () => {
    const res = await getCategorias();
    setCategorias(res.data);
  };

  const handleAddCategoria = async () => {
    if (!novoNome) return;
    await createCategoria({ nome: novoNome });
    setNovoNome('');
    fetchCategorias();
  };
  
   
  return (
    <div className="container mt-4">
      <h3>Categorias</h3>
      <ul>
        {categorias.map(c => <li key={c.id}>{c.nome}</li>)}
      </ul>
      <input
        className="form-control my-2"
        placeholder="Nova Categoria"
        value={novoNome}
        onChange={e => setNovoNome(e.target.value)}
      />
      <button className="btn btn-success" onClick={handleAddCategoria}>Adicionar Categoria</button>
    </div>
  );
}

export default Categorias;
