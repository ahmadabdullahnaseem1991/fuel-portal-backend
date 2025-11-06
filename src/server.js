const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const authRouter = require('./routes/auth');
const iotRouter = require('./routes/iot');
const tanksRouter = require('./routes/tanks');
const dispensersRouter = require('./routes/dispensers');
const reportsRouter = require('./routes/reports');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/auth', authRouter);
app.use('/api/iot', iotRouter);
app.use('/api/tanks', tanksRouter);
app.use('/api/dispensers', dispensersRouter);
app.use('/api/reports', reportsRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
