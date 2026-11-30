import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export const generateCoin = async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({
                error: 'A valid prompt is required',
            });
        }

        const result = await openai.images.generate({
            model: 'gpt-image-1.5',
            prompt,
            n: 1,
            size: '1024x1024',
            output_format: 'png',
            background: 'transparent',
            quality: 'high',
        });

        res.json({
            image: `data:image/png;base64,${result.data[0].b64_json}`,
        });
    } catch (error) {
        console.error('Image generation failed:', error);

        res.status(500).json({
            error: error.message || 'Image generation failed',
        });
    }
}