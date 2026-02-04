const express = require('express');
const session = require('express-session');
const Sequelize = require('sequelize');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');
const axios = require('axios');
const Cliente =require('./models/Cliente.js');
const Chofer=require('./models/Chofer.js');
const Camion = require('./models/Camion.js');
const Estado = require('./models/Estado.js');
const Condado = require('./models/Condando.js');
const Ciudad = require('./models/Ciudad.js');
const Usuario = require('./models/Usuario.js');
const VistaAcopio = require('./models/VistaAcopio');
const { QueryTypes } = require('sequelize');
const { Op } = require('sequelize');
const cookieParser = require('cookie-parser');



const id_pais = 21;

const app = express();
const sessionConfig = {
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
    unset: 'destroy'
};

app.use(session(sessionConfig));

app.use(cors());
app.use(express.json());
const port = 3300;
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());


// Configuración de Sequelize: conexión a la base de datos MySQL
const sequelize = new Sequelize('acopio', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});


sequelize.authenticate()
  .then(() => console.log('✔ Conectado a MySQL como nodeapp'))
  .catch(err => console.error('✘ Error de conexión:', err));

sequelize.authenticate()
  .then(() => {
    console.log('Conexión a la base de datos establecida correctamente.');
  })
  .catch(err => {
    console.error('Error al conectar a la base de datos:', err);
  });

// Configura una ruta para manejar solicitudes GET a la ruta raíz
app.get('/', (req, res) => {
    res.send('Bienvenido al servidor');
});

// Escucha las solicitudes en el puerto especificado
app.listen(port, () => {
    console.log(`Servidor backend escuchando en http://localhost:${port}`);
});
//endpoint usuarios
app.get('/api/usuarios', (req, res) => {
    // Realiza una consulta a la tabla usuario utilizando Sequelize
    sequelize.query('SELECT * FROM usuario', { type: Sequelize.QueryTypes.SELECT })
        .then(usuarios => {
            res.json(usuarios);
        })
        .catch(err => {
            // Si hay un error en la consulta, envía un mensaje de error como respuesta
            console.error('Error al obtener usuarios:', err);
            res.status(500).json({ error: 'Error al obtener usuarios' });
        });
});

// Endpoint para crear un nuevo usuario
app.post('/api/usuarios/crear', async (req, res) => {
  const { Usuario: nombreUsuario, Password, id_chofer } = req.body;

  if (!nombreUsuario || !Password) {
      return res.status(400).json({ error: 'Faltan datos necesarios' });
  }

  const rol = id_chofer ? 'Chofer' : 'Admin';

  try {
      const nuevoUsuario = await Usuario.create({
          Usuario: nombreUsuario,
          Password,
          id_chofer: id_chofer || null,
          Rol: rol,  // Añadido el campo Rol
          Fecha_Creacion: new Date(),
          Fecha_Modificaion: new Date()
      });
      res.status(201).json(nuevoUsuario);
  } catch (err) {
      console.error('Error al crear usuario:', err);
      res.status(500).json({ error: 'Error al crear usuario' });
  }
});
//enpoint para editar usuario
app.put('/api/usuarios/editar/:id', async (req, res) => {
  const { id } = req.params;
  const { Usuario: nombreUsuario, Password, id_chofer } = req.body;

  if (isNaN(parseInt(id))) {
    return res.status(400).json({ message: 'ID inválido' });
  }

  try {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Actualiza los campos
    usuario.Usuario = nombreUsuario;
    usuario.Password = Password;
    usuario.id_chofer = id_chofer !== null ? id_chofer : null;

    await usuario.save();
    res.json({ message: 'Usuario actualizado con éxito', usuario });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});
//endpoint para eliminar usuario
app.delete('/api/usuarios/eliminar/:id', async (req, res) => {
  const { id } = req.params;

  if (isNaN(parseInt(id))) {
      return res.status(400).json({ message: 'ID inválido' });
  }

  try {
      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
          return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      await usuario.destroy();
      res.json({ message: 'Usuario eliminado con éxito' });
  } catch (error) {
      console.error('Error al eliminar usuario:', error);
      res.status(500).json({ message: 'Error interno del servidor' });
  }
});
// Endpoint para verificar si un usuario existe
app.get('/api/usuarios/verificar/:nombre', async (req, res) => {
  const { nombre } = req.params;

  try {
      const usuario = await Usuario.findOne({ where: { Usuario: nombre } });
      res.json({ existe: !!usuario });
  } catch (error) {
      console.error('Error al verificar usuario:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
  }
});
// Endpoint para verificar si hya un chofer asociado al usuario
app.get('/api/usuarios/verificar-chofer/:id_chofer', (req, res) => {
  const id_chofer = req.params.id_chofer;

  // Suponiendo que tienes un modelo de Usuario
  Usuario.findOne({ where: { id_chofer: id_chofer } })
      .then(usuario => {
          if (usuario) {
              return res.json({ existe: true });
          }
          return res.json({ existe: false });
      })
      .catch(error => {
          console.error('Error al verificar chofer:', error);
          return res.status(500).json({ error: 'Error interno del servidor' });
      });
});

//endpoint clientes
app.get('/api/clientes',(req,res)=>{
    sequelize.query('SELECT * FROM cliente',{type:Sequelize.QueryTypes.SELECT})
    .then(clientes=>{
        res.json(clientes);
    })
    .catch(err=>{
        console.error('Error al obtener clientes:',err);
        res.status(500).json({error:'Error al obtener clientes'});
    })
});
//Endpoint para crear un cliente
app.post('/api/clientes/crear', async (req, res) => {
    try {
      const nuevoCliente = await Cliente.create(req.body);
      res.json(nuevoCliente);
    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Hubo un error al crear el cliente' });
    }
  });
// Endpoint para actualizar un cliente
app.put('/api/clientes/:id', async (req, res) => {
  try {
      const { id } = req.params;
      const [updated] = await Cliente.update(req.body, {
          where: { id_cliente: id }
      });
      if (updated) {
          const updatedCliente = await Cliente.findOne({ where: { id_cliente: id } });
          res.json(updatedCliente);
      } else {
          res.status(404).json({ error: 'Cliente no encontrado' });
      }
  } catch (error) {
      console.error('Error al actualizar el cliente:', error);
      res.status(500).json({ error: 'Error al actualizar el cliente' });
  }
});

//Ednpoint para eliminar un cliente
app.delete('/api/clientes/:id', async (req, res) => {
    try {
      const id = req.params.id;
      await Cliente.destroy({ where: { id_cliente: id } });
      res.status(200).send({ message: 'Cliente eliminado exitosamente' });
    } catch (error) {
      res.status(500).send({ message: 'Error al eliminar el cliente', error });
    }
  });

// Endpoint para inicio de sesión
app.post('/api/login', async (req, res) => {
  const { Usuario, Password } = req.body;

  try {
    const usuario = await sequelize.query(
      `SELECT u.*, c.id_camion
       FROM usuario u
       LEFT JOIN chofer c ON u.id_chofer = c.id_chofer
       WHERE u.Usuario = ?`,
      {
        replacements: [Usuario],
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (!usuario || usuario.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const passwordMatch = (Password === usuario[0].Password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    const role = usuario[0].Rol || (usuario[0].id_chofer ? 'chofer' : 'admin');
    const tokenPayload = {
      userId: usuario[0].id,
      username: usuario[0].Usuario,
      role,
      id_chofer: usuario[0].id_chofer || null,
      id_camion: usuario[0].id_camion || null,
      fechaActual: new Date().toISOString()
    };

    const token = jwt.sign(tokenPayload, 'secreto', { expiresIn: '1h' });

    req.session.userId = usuario[0].id;

    // ✅ RESPUESTA COMPLETA PARA IONIC
    res.json({
      token,
      role,
      id_chofer: tokenPayload.id_chofer,
      id_camion: tokenPayload.id_camion,
      fechaActual: tokenPayload.fechaActual
    });

  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// END POINT CHOFERES
//end point mostrar choferes
app.get('/api/choferes',(req,res)=>{
     sequelize.query('SELECT * FROM chofer',{type:Sequelize.QueryTypes.SELECT})
     .then(choferes=>{
         res.json(choferes);
        })
    .catch(err=>{
         console.error('Error al obtener choferes:',err);
        res.status(500).json({error:'Error al obtener choferes'});
        })
});

 //end point para crear choferes
 app.post('/api/choferes/crear', async (req, res) => {
  try {
    console.log('Datos recibidos:', req.body);
    const nuevoChofer = await Chofer.create(req.body);
    console.log('Chofer creado:', nuevoChofer);
    res.status(201).json(nuevoChofer);
  } catch (error) {
    console.error('Error al crear chofer:', error);
    res.status(500).json({ mensaje: 'Error al crear chofer', error });
  }
});


// end point para editar choferes
app.put('/api/choferes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [updated] = await Chofer.update(req.body, {
            where: { id_chofer: id }
        });
        if (updated) {
            const updateChofer = await Chofer.findOne({ where: { id_chofer: id } });
            res.json(updateChofer);
        } else {
            res.status(404).json({ error: 'Chofer no encontrado' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar el chofer' });
    }
});
//end point para eliminar choferes
app.delete('/api/choferes/:id', async (req, res) => {
    try {
      const id = req.params.id;
      await Chofer.destroy({ where: { id_chofer: id } });
      res.status(200).send({ message: 'Chofer eliminado exitosamente' });
    } catch (error) {
      res.status(500).send({ message: 'Error al eliminar el chofer', error });
    }
  });
//ENDPOINT PARA CAMIONES
// Obtener camiones
app.get('/api/camiones', (req, res) => {
  sequelize.query('SELECT * FROM camion', { type: sequelize.QueryTypes.SELECT })
  .then(camiones => {
      res.json(camiones);
  })
  .catch(err => {
      console.error('Error al obtener camiones:', err);
      res.status(500).json({ error: 'Error al obtener camiones' });
  });
});

// Crear camión
app.post('/api/camiones/crear', async (req, res) => {
  try {
      const nuevoCamion = await Camion.create(req.body);
      res.json(nuevoCamion);
  } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Hubo un error al crear el Camion' });
  }
});

// Actualizar camión
app.put('/api/camiones/:id', async (req, res) => {
  try {
      const { id } = req.params;
      const [updated] = await Camion.update(req.body, {
          where: { id_camion: id }
      });
      if (updated) {
          const updateCamion = await Camion.findOne({ where: { id_camion: id } });
          res.json(updateCamion);
      } else {
          res.status(404).json({ error: 'Camion no encontrado' });
      }
  } catch (error) {
      res.status(500).json({ error: 'Error al actualizar el camión' });
  }
});

// Eliminar camión
app.delete('/api/camiones/:id', async (req, res) => {
  try {
      const id = req.params.id;
      await Camion.destroy({ where: { id_camion: id } });
      res.status(200).send({ message: 'Camión eliminado exitosamente' });
  } catch (error) {
      res.status(500).send({ message: 'Error al eliminar el camión', error });
  }
});
// Obtener datos de la vista_acopio
app.get('/api/acopios', async (req, res) => {
  const search  = req.query.search  || '';
  const dateStr = req.query.date    || '';
  const choferId = req.query.id_chofer || null;

  const replacements = {
    searchParam: `%${search}%`,
    dateParam: dateStr
  };

  const whereClauses = [];

  if (search) {
    whereClauses.push(`
      (
        Cliente_Nombre         LIKE :searchParam
     OR Chofer_Nombre          LIKE :searchParam
     OR Camion_Identificador   LIKE :searchParam
     OR codigo_postal          LIKE :searchParam
     OR direccion              LIKE :searchParam
      )
    `);
  }

  if (dateStr) {
    whereClauses.push(`Fecha = :dateParam`);
  }

  // 🟢 NUEVO: filtrar por chofer SOLO si viene
  if (choferId) {
    whereClauses.push(`chofer_id_chofer = :choferId`);
    replacements.choferId = choferId;
  }

  const sql = `
    SELECT
      id_acopio,
      Fecha,
      cliente_id_cliente      AS cliente_id,
      Cliente_Nombre,
      Cliente_Fecha_ultima_visita,
      Cliente_Intervalo_de_visita,
      Cliente_Intervalo_reasignado,
      chofer_id_chofer,
      Chofer_Nombre,
      camion_id_camion,
      Camion_Identificador,
      Cantidad,
      Estado,
      codigo_postal,
      direccion,
      latitud,
      longitud,
      codigo_postal,
      monto_pagar,
      Cliente_Telefono,
      Cliente_Hora_de_Recogida
    FROM vista_acopio
    ${whereClauses.length ? 'WHERE ' + whereClauses.join(' AND ') : ''}
  `;

  try {
    const acopios = await sequelize.query(sql, {
      replacements,
      type: Sequelize.QueryTypes.SELECT
    });

    res.json(acopios);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener acopios' });
  }
});


// Ruta para crear un nuevo acopio
app.post('/api/acopios/crear', async (req, res) => {
    try {
        const { Fecha, id_cliente, id_chofer, id_camion, Cantidad, direccion, Estado,latitud,longitud,codigo_postal} = req.body;
        await sequelize.query('CALL CrearAcopio(:Fecha, :id_cliente, :id_chofer, :id_camion, :Cantidad, :direccion, :Estado,:latitud,:longitud,:codigo_postal)', {
            replacements: { Fecha, id_cliente, id_chofer, id_camion, Cantidad,direccion, Estado,latitud,longitud,codigo_postal }
        });
        res.json({ mensaje: 'Acopio creado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Hubo un error al crear el acopio' });
    }
});

// Ruta para editar un acopio existente
app.put('/api/acopios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { Fecha, id_cliente, id_chofer, id_camion, Cantidad, direccion,Estado,latitud,longitud,codigo_postal } = req.body;
        await sequelize.query('CALL EditarAcopio(:id, :Fecha, :id_cliente, :id_chofer, :id_camion, :Cantidad, :direccion, :Estado,:latitud,:longitud,:codigo_postal)', {
            replacements: { id, Fecha, id_cliente, id_chofer, id_camion, Cantidad,direccion, Estado,latitud,longitud,codigo_postal }
        });
        res.json({ mensaje: 'Acopio actualizado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Hubo un error al actualizar el acopio' });
    }
});

// Ruta para eliminar un acopio existente
app.delete('/api/acopios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await sequelize.query('CALL EliminarAcopio(:id)', {
            replacements: { id }
        });
        res.json({ mensaje: 'Acopio eliminado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Hubo un error al eliminar el acopio' });
    }
});

// Ruta para editar chofer, camión y hora de recogida de un acopio
app.put('/api/acopios/chofer-camion/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { id_chofer, id_camion, hora_de_recogida } = req.body;

        await sequelize.query(
            'CALL EditarChoferCamionAcopio(:acopioId_param, :choferId_param, :camionId_param, :horaRecogida_param)',
            {
                replacements: {
                    acopioId_param: id,
                    choferId_param: id_chofer,
                    camionId_param: id_camion,
                    horaRecogida_param: hora_de_recogida
                }
            }
        );

        res.json({ mensaje: 'Chofer, camión y hora de recogida actualizados exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al actualizar chofer, camión y hora de recogida del acopio' });
    }
});

//Inicializar_acopio
app.post('/api/acopios/inicializar', async (req, res) => {
  const { fecha, chofer, camion } = req.body;
  const query = `
    CALL inicializar_acopios(?, ?, ?);
  `;
  try {
    const results = await sequelize.query(query, {
      replacements: [fecha, chofer, camion]
    });
    res.json({ message: 'Acopios inicializados con éxito', results });
  } catch (error) {
    console.error('Error al inicializar acopios:', error);
    res.status(500).json({ error: 'Error al inicializar acopios' });
  }
});

app.post('/api/acopios/iniciar-auto', async (req, res) => {
  const { fecha } = req.body;

  try {
    // Ejecutar el procedimiento sin ninguna validación
    await sequelize.query(`CALL iniciar_dia_auto(?)`, {
      replacements: [fecha],
    });

    res.json({ message: 'Acopios inicializados con éxito' });

  } catch (error) {
    console.error('Error al inicializar acopios automáticamente:', error);
    res.status(500).json({ error: 'Error interno al inicializar acopios' });
  }
});


//backend simular
app.get('/api/acopios/simular', async (req, res) => {
  try {
    const { fecha, id_chofer } = req.query;

    if (!fecha) {
      return res.status(400).json({ error: 'Fecha requerida' });
    }

  let query = `
  SELECT
      c.id_cliente, c.Nombre, c.Direccion,
      c.id_chofer, c.id_camion,
      c.Codigo_Postal, c.Region,
      c.Intervalo_de_visita, c.intervalo_reasignado,
      c.Fecha_ultima_visita, c.Hora_de_Recogida
  FROM cliente c
  WHERE c.estado = 1
    AND DATE(DATE_ADD(
          c.Fecha_ultima_visita,
          INTERVAL CASE
                     WHEN c.intervalo_reasignado > 0 THEN c.intervalo_reasignado
                     ELSE c.Intervalo_de_visita
                   END DAY
        )) = DATE(?)
`;

    let replacements = [fecha];

    if (id_chofer) {
      query += ' AND c.id_chofer = ?';
      replacements.push(id_chofer);
    }

    query += ' ORDER BY c.Nombre';

    const [clientes] = await sequelize.query(query, { replacements });

    res.json(clientes);
  } catch (error) {
    console.error('Error al simular planificación:', error);
    res.status(500).json({ error: 'Error al simular planificación' });
  }
});

//backend editar clientes desde las rutas
app.put('/api/simulacion/rutas/:id', async (req, res) => {
  const id = req.params.id;
  const { id_chofer, Intervalo_de_visita, Hora_de_Recogida, intervalo_reasignado } = req.body;

  try {
    await sequelize.query(`
      UPDATE cliente
      SET
        id_chofer = ?,
        Intervalo_de_visita = ?,
        Hora_de_Recogida = ?,
        intervalo_reasignado = ?,
        Fecha_modificacion = NOW()
      WHERE id_cliente = ?
    `, {
      replacements: [id_chofer, Intervalo_de_visita, Hora_de_Recogida, intervalo_reasignado, id]
    });

    res.json({ mensaje: 'Cliente actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});


//backend historico

app.get('/api/acopios/historico', async (req, res) => {
  try {
    const { desde, hasta, id_cliente } = req.query;

    if (!desde || !hasta) {
      return res.status(400).json({ error: 'Debe especificar un rango de fechas' });
    }

    const query = `
      SELECT
        a.fecha,
        c.Nombre AS cliente,
        c.Direccion,
        ch.nombre AS chofer,
       a.Cantidad AS cantidad,
  a.Monto_Pagar AS monto_pagar
      FROM acopio a
      JOIN cliente c ON a.id_cliente = c.id_cliente
      JOIN chofer ch ON c.id_chofer = ch.id_chofer
      WHERE a.estado = 1
        AND a.fecha BETWEEN ? AND ?
        ${id_cliente ? 'AND c.id_cliente = ?' : ''}
      ORDER BY c.Nombre, a.fecha
    `;

    const replacements = id_cliente ? [desde, hasta, id_cliente] : [desde, hasta];

    const [resultados] = await sequelize.query(query, { replacements });

    res.json(resultados);
  } catch (error) {
    console.error('Error al obtener histórico:', error);
    res.status(500).json({ error: 'Error al obtener histórico de acopios' });
  }
});



app.post('/api/acopios/emergencia', async (req, res) => {
  const { id_cliente, fecha } = req.body;

  // Validación básica
  if (!id_cliente || !fecha) {
    return res.status(400).json({ error: 'Faltan parámetros: id_cliente o fecha.' });
  }

  const query = `CALL agregar_acopio_emergencia(?, ?);`;

  try {
    const results = await sequelize.query(query, {
      replacements: [id_cliente, fecha]
    });
    res.json({ message: 'Acopio de emergencia creado con éxito', results });
  } catch (error) {
    console.error('Error al crear acopio de emergencia:', error);
    res.status(500).json({ error: 'Error al crear acopio de emergencia' });
  }
});


// Completar Acopio
app.post('/api/acopios/completar', async (req, res) => {
  const {
    id_acopio,
    monto_pagar,
    fecha,
    cantidad,
    intervalo = null
  } = req.body;

  const query = `CALL CompletarAcopio(?, ?, ?, ?, ?);`;

  try {
    const results = await sequelize.query(query, {
      replacements: [id_acopio, monto_pagar, fecha, cantidad, intervalo]
    });
    res.json({ message: 'Acopio completado con éxito', results });
  } catch (error) {
    console.error('Error al completar acopio:', error);
    res.status(500).json({ error: 'Error al completar acopio' });
  }
});

//Anular acopio
app.post('/api/acopios/anular', async (req, res) => {
  const { id_acopio, fecha, intervalo = null } = req.body;

  const query = `CALL anular_acopio(?, ?, ?);`;

  try {
    const results = await sequelize.query(query, {
      replacements: [id_acopio, fecha, intervalo]
    });
    res.json({ message: 'Acopio anulado con éxito', results });
  } catch (error) {
    console.error('Error al anular acopio:', error);
    res.status(500).json({ error: 'Error al anular acopio' });
  }
});

// Obtener Estados
app.get('/api/estados', async (req, res) => {
    try {
      const estados = await Estado.findAll({ where: { id_pais } });
      res.json(estados);
    } catch (error) {
      res.status(500).json({ error: 'Error obteniendo los estados' });
    }
  });

  // Obtener Condados por Estado
  app.get('/api/condados/:codigo_estado', async (req, res) => {
    const { codigo_estado } = req.params;
    try {
      const condados = await Condado.findAll({
        where: { id_pais, codigo_estado }
      });
      res.json(condados);
    } catch (error) {
      res.status(500).json({ error: 'Error obteniendo los condados' });
    }
  });

  // Obtener Ciudades por Condado
  app.get('/api/ciudades/:codigo_estado/:codigo_condado', async (req, res) => {
    const { codigo_estado, codigo_condado } = req.params;
    try {
      const ciudades = await Ciudad.findAll({
        where: { id_pais, codigo_estado, codigo_condado }
      });
      res.json(ciudades);
    } catch (error) {
      res.status(500).json({ error: 'Error obteniendo las ciudades' });
    }
  });
  // Búsqueda en Tiempo Real de Códigos Postales
  app.get('/api/codigos-postales', async (req, res) => {
    const { search } = req.query;
    try {
      const codigos = await Ciudad.findAll({
        where: {
          id_pais,
          codigo_postal: {
            [Op.like]: `${search}%`
          }
        },
        attributes: ['codigo_postal']
      });
      res.json(codigos);
    } catch (error) {
      res.status(500).json({ error: 'Error obteniendo los códigos postales' });
    }
  });
  app.get('/api/coordenadas/:codigo_postal', async (req, res) => {
    const { codigo_postal } = req.params;
    try {
      const coordenada = coordenadas[codigo_postal];
      if (coordenada) {
        res.json(coordenada);
      } else {
        res.status(404).json({ error: 'Código postal no encontrado' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Error obteniendo las coordenadas' });
    }
  });
// Geocodificación: dirección → coordenadas
app.get('/api/geocode', async (req, res) => {
  const { address } = req.query;
  if (!address) {
    return res.status(400).json({ error: 'Debe enviar el parámetro address' });
  }

  try {
    // Llamada a Nominatim
    const nominatimUrl =
      'https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' +
      encodeURIComponent(address);

    const response = await axios.get(nominatimUrl, {
      headers: { 'User-Agent': 'MiAppAcopios/1.0 (tu-email@dominio.com)' }
    });

    if (response.data.length === 0) {
      return res.status(404).json({ error: 'Dirección no encontrada' });
    }

    const { lat, lon } = response.data[0];
    res.json({ lat: parseFloat(lat), lng: parseFloat(lon) });
  } catch (err) {
    console.error('Error en geocodificación:', err.message);
    res.status(500).json({ error: 'Error en geocodificación' });
  }
});
// Geocodificación inversa: coordenadas → dirección //por si se necesita
app.get('/api/reverse-geocode', async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ error: 'Debe enviar lat y lng' });
  }

  try {
    const url =
      'https://nominatim.openstreetmap.org/reverse?format=json&lat=' +
      encodeURIComponent(lat) +
      '&lon=' +
      encodeURIComponent(lng);

    const response = await axios.get(url, {
      headers: { 'User-Agent': 'MiAppAcopios/1.0 (tu-email@dominio.com)' }
    });

    const address = response.data.display_name;
    res.json({ address });
  } catch (err) {
    console.error('Error en geocodificación inversa:', err.message);
    res.status(500).json({ error: 'Error en geocodificación inversa' });
  }
});
//end point corregir realizado
app.put('/api/acopios/:id/corregir-realizado', async (req, res) => {
  const id_acopio = Number(req.params.id);
  const { monto_pagar, cantidad, intervalo } = req.body;

  if (!Number.isFinite(id_acopio)) {
    return res.status(400).json({ error: 'id_acopio inválido' });
  }

  // Normaliza
  const cantidadNum =
    cantidad === null || cantidad === undefined || cantidad === ''
      ? null
      : Number(cantidad);

  const intervaloNum =
    intervalo === null || intervalo === undefined || intervalo === ''
      ? null
      : Number(intervalo);

  // Validaciones mínimas
  if (cantidadNum !== null && !Number.isFinite(cantidadNum)) {
    return res.status(400).json({ error: 'cantidad inválida' });
  }
  if (intervaloNum !== null && (!Number.isFinite(intervaloNum) || intervaloNum <= 0)) {
    return res.status(400).json({ error: 'intervalo inválido' });
  }

  const t = await sequelize.transaction();
  try {
    // 1) Verificar acopio y estado, y obtener id_cliente
    const [rows] = await sequelize.query(
      `SELECT id_acopio, id_cliente, Estado
       FROM acopio
       WHERE id_acopio = ? FOR UPDATE`,
      { replacements: [id_acopio], transaction: t }
    );

    if (!rows.length) {
      await t.rollback();
      return res.status(404).json({ error: 'Acopio no encontrado' });
    }

    const acopio = rows[0];

    // 0=Pendiente, 1=Realizado, 2=Reasignado (según tu mapeo)
    if (Number(acopio.Estado) !== 1) {
      await t.rollback();
      return res.status(400).json({ error: 'Solo se puede corregir si el acopio está Realizado' });
    }

    // 2) Update acopio: solo pisa si viene valor (si viene null, conserva lo existente)
    await sequelize.query(
      `UPDATE acopio
       SET
         Monto_Pagar = COALESCE(?, Monto_Pagar),
         Cantidad = COALESCE(?, Cantidad)
       WHERE id_acopio = ?`,
      {
        replacements: [monto_pagar ?? null, cantidadNum, id_acopio],
        transaction: t
      }
    );

    // 3) Update intervalo de visita en cliente si vino
    if (intervaloNum !== null) {
      await sequelize.query(
        `UPDATE cliente
         SET Intervalo_de_visita = ?
         WHERE id_cliente = ?`,
        { replacements: [intervaloNum, acopio.id_cliente], transaction: t }
      );
    }

    await t.commit();
    return res.json({ ok: true, message: 'Acopio realizado corregido' });
  } catch (error) {
    await t.rollback();
    console.error('Error al corregir realizado:', error);
    return res.status(500).json({ error: 'Error interno al corregir realizado' });
  }
});
//end point corregir reasignados
app.put('/api/acopios/:id/corregir-reasignado', async (req, res) => {
  const id_acopio = Number(req.params.id);
  const { intervalo } = req.body;

  if (!Number.isFinite(id_acopio)) {
    return res.status(400).json({ error: 'id_acopio inválido' });
  }

  const intervaloNum =
    intervalo === null || intervalo === undefined || intervalo === ''
      ? null
      : Number(intervalo);

  if (intervaloNum !== null && (!Number.isFinite(intervaloNum) || intervaloNum <= 0)) {
    return res.status(400).json({ error: 'intervalo inválido' });
  }

  const t = await sequelize.transaction();
  try {
    // 1) Verificar acopio y estado, y obtener id_cliente
    const [rows] = await sequelize.query(
      `SELECT id_acopio, id_cliente, Estado
       FROM acopio
       WHERE id_acopio = ? FOR UPDATE`,
      { replacements: [id_acopio], transaction: t }
    );

    if (!rows.length) {
      await t.rollback();
      return res.status(404).json({ error: 'Acopio no encontrado' });
    }

    const acopio = rows[0];

    if (Number(acopio.Estado) !== 2) {
      await t.rollback();
      return res.status(400).json({ error: 'Solo se puede corregir si el acopio está Reasignado' });
    }

    // 2) Update cliente (si viene null, no cambiamos nada; o si prefieres limpiar, te lo adapto)
    if (intervaloNum !== null) {
      await sequelize.query(
        `UPDATE cliente
         SET Intervalo_de_visita = ?, Intervalo_reasignado = ?
         WHERE id_cliente = ?`,
        { replacements: [intervaloNum, intervaloNum, acopio.id_cliente], transaction: t }
      );
    }

    await t.commit();
    return res.json({ ok: true, message: 'Acopio reasignado corregido' });
  } catch (error) {
    await t.rollback();
    console.error('Error al corregir reasignado:', error);
    return res.status(500).json({ error: 'Error interno al corregir reasignado' });
  }
});
