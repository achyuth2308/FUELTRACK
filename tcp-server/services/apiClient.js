const logger = require('../utils/logger');

async function request(method, path, payload = undefined) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
        const headers = {
            'x-internal-token': process.env.INTERNAL_API_TOKEN || 'dev-internal-token'
        };

        if (payload !== undefined) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(`${process.env.API_BASE_URL || 'http://localhost:4000/api'}${path}`, {
            method,
            headers,
            body: payload !== undefined ? JSON.stringify(payload) : undefined,
            signal: controller.signal
        });

        const text = await response.text();
        let body = text;

        try {
            body = text ? JSON.parse(text) : null;
        } catch (error) {
            body = text;
        }

        if (!response.ok) {
            logger.error('Internal API request failed', { method, path, status: response.status, body });
            throw new Error(`Internal API request failed with status ${response.status}`);
        }

        return body;
    } catch (error) {
        logger.error('Internal API network error', { method, path, error: error.message });
        throw error;
    } finally {
        clearTimeout(timeout);
    }
}

function get(path) {
    return request('GET', path);
}

function post(path, payload) {
    return request('POST', path, payload);
}

module.exports = {
    request,
    get,
    post
};