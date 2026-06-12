//* Recuerden que este archivo SOLO tiene responsabilidad de arrancar el servidor.
import app from './server';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Todo API running on port ${PORT}`);
});