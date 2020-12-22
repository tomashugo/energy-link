const {Observable} = require ('rxjs');
const automl = require('@google-cloud/automl');

class AutoMlService {
    constructor () {
        this.projectId = `cedar-bot-123715`;
        this.computeRegion = `us-central1`;
        this.modelId = `ICN5545982829990510592`;
        this.scoreThreshold = `0.5`;

        this.client = new automl.PredictionServiceClient();
        this.modelFullId = this.client.modelPath(this.projectId, this.computeRegion, this.modelId);
    }


    async predict(imageBase64) {        
        const payload = {};
        payload.image = { imageBytes: imageBase64 };

        const params = {};

        if (this.scoreThreshold) {
            params.score_threshold = this.scoreThreshold;
        }

        const [response] = await this.client.predict({
            name: this.modelFullId,
            payload: payload,
            params: params,
        });

        return response;       
    }
}

module.exports = AutoMlService;