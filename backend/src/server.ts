import express from 'express'

const app = express()
const PORT = 3000

app.use(express.json())

app.get("/api/orders", (req, res) =>{
    res.status(200).json([])
})

app.listen(PORT, ()=>{
    console.log(`App listenining on PORT ${PORT}`)
})