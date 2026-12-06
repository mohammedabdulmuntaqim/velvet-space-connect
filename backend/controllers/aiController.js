import { runAssistant } from '../services/assistantService.js'
import { interpretSearch } from '../services/aiSearchService.js'
import { writeDescription } from '../services/descriptionService.js'
import { getRecommendations } from '../services/recommendationService.js'

export const assistant = async (req, res) => {
  const action = await runAssistant(req.body)
  res.json({ success: true, action })
}

export const searchFromText = async (req, res) => {
  const result = await interpretSearch(req.body.query)
  res.json({ success: true, ...result })
}

export const description = async (req, res) => {
  const text = await writeDescription(req.body)
  res.json({ success: true, description: text })
}

export const recommendations = async (req, res) => {
  const result = await getRecommendations(req.user)
  res.json({ success: true, ...result })
}