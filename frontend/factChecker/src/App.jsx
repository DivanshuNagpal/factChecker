import { useState } from 'react'
import Home from './pages/Home';

function App() {
  const [page,setPage] = useState()
  return(
  <>
    <Home/>
  </>
  );
    
}


export default App
