import express from 'express'

const app = express()
const PORT = 3000

app.use(express.json())

type Status = 'Pending' | 'Completed' | 'Cancelled'

interface Order{
    id: string
    customerName: string,
    productName: string,
    quantity: number,
    unitPrice: number,
    totalAmount: number,
    status: Status,
    createdAt: string
}

let orders: Order[] = []

app.get("/api/orders", (req, res) =>{
    return res.status(200).json(orders)
})

app.get("/api/orders/:id", (req, res) =>{
    const id = req.params.id
    const order = orders.find(o => o.id === id)
    if(!order)
        return res.status(404).json({message: 'Order not found'})
    return res.status(200).json(order)
})

app.post("/api/orders", (req, res) =>{
    const {customerName, productName, quantity, unitPrice} = req.body ?? {};

    if(typeof(customerName) !== 'string' || !customerName.trim())
        return res.status(400).json({message: 'Customer name is required'})
    if(typeof(productName) !== 'string' || !productName.trim())
        return res.status(400).json({message: 'Product name is required'})
    if(!Number.isInteger(quantity) || quantity <= 0)
        return res.status(400).json({message: 'Quantity should be positive integer'})
    if(!Number.isFinite(unitPrice) || unitPrice <= 0)
        return res.status(400).json({message: 'Unit price must be greater than zero'})

    const newOrder: Order = {
        id: crypto.randomUUID(),
        customerName,
        productName,
        quantity,
        unitPrice,
        totalAmount: quantity*unitPrice,
        status: 'Pending',
        createdAt: new Date().toISOString()
    }
    orders.push(newOrder)
    return res.status(201).json(newOrder)
})

app.patch("/api/orders/:id/status", (req, res) => {
    const order = orders.find(o => o.id === req.params.id)
    if(!order)
        return res.status(404).json({message: 'Order not found'})
    const {status} = req.body ?? {}
    if(status !== 'Completed' || status !== 'Cancelled')
        return res.status(400).json({message: 'Status must be either Completed or Cancelled'})

    if(order.status !== 'Pending')
        return res.status(400).json({message: `Order is already ${order.status}`})

    order.status = status
    return res.json(order)
})

app.delete("/api/orders/:id", (req, res)=>{
    const exists = orders.some(o => o.id === req.params.id)
    if(!exists)
        return res.status(404).json({message: "Order does not exist"})
    orders = orders.filter(o => o.id !== req.params.id)
    return res.status(204).end()
})

app.listen(PORT, ()=>{
    console.log(`App listenining on PORT ${PORT}`)
})