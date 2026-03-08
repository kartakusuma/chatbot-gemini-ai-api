import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const app = express()
const port = process.env.PORT || 8181
const geminiModel = process.env.MODEL || 'gemini-2.5-flash-lite'

const ai = new GoogleGenAI({
    apiKey: process.env.AI_API_KEY
})

app.use(cors())
app.use(express.json({ limit: '10mb' }))

app.post('/api/chat', async (req, res) => {
    try {
        const { conversation } = req.body

        if (!conversation || !Array.isArray(conversation)) {
            return res.status(400).json({ error: 'Conversation must be an array of messages'})
        }

        const contents = conversation.map(msg => {
            const parts = [{ text: msg.text}]

            if (msg.file) {
                parts.push({
                    inlineData: {
                        mimeType: msg.file.mimeType,
                        data: msg.file.data
                    }
                })
            }

            return {
                role: msg.role === 'user' ? 'user' : 'model',
                parts
            }
        })

        const response = await ai.models.generateContent({
            model: geminiModel,
            contents,
            config: {
                temperature: 0.7,
                systemInstruction: process.env.AI_INSTRUCTIONS || 'You are a helpful assistant.'
            }
        })

        res.status(200).json({ result: response.text })
    } catch (error) {
        console.error('Error processing chat:', error)
        res.status(500).json({ error: error.message })
    }
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})

