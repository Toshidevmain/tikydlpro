import express from "express"
import axios from "axios"
import mongoose from "mongoose"
import path from "path"
import { fileURLToPath } from "url"

const app = express()
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

mongoose.connect("mongodb+srv://toshidev0:zcode22107@dbtxt.3dxoaud.mongodb.net/TIKTOKXL")

const videoSchema = new mongoose.Schema({}, { strict: false })
const Video = mongoose.model("Video", videoSchema)

app.post("/api/fetch", async (req, res) => {
  try {
    const { url } = req.body
    if (!url) return res.status(400).json({ error: "Missing URL" })

    const apiUrl = "https://www.tikwm.com/api/"
    const response = await axios.post(apiUrl, { url, hd: 1 })
    if (response.data.code !== 0) return res.status(400).json({ error: "Failed to fetch metadata" })

    const data = response.data.data
    data.source_url = url
    if (data.id) {
      data.tiktok_id = data.id
      delete data.id
    }

    const saved = new Video(data)
    await saved.save()

    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.listen(3000, () => console.log("Server running on http://localhost:3000"))
