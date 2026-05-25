import { useMemo, useState } from 'react';
import { formatDateTime } from '../utils/dateUtils';

function statusClass(status) {
    const value = String(status || '').toLowerCase();
    if (value === 'queued') return 'medium';
    if (value === 'sent') return 'low';
    if (value === 'acknowledged') return 'online';
    if (value === 'failed') return 'critical';
    return 'idle';
}

export default function CommandCenter({ presets = [], commands = [], onQueueCommand, vehicleName }) {
    const [commandType, setCommandType] = useState('REQUEST_STATUS');
    const [commandText, setCommandText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const selectedPreset = useMemo(
        () => presets.find((item) => item.code === commandType),
        [presets, commandType]
    );

    async function handleSubmit(event) {
        event.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await onQueueCommand({
                commandType,
                commandText: commandType === 'CUSTOM_OTA' ? commandText : undefined,
                commandPayload: {}
            });
            if (commandType === 'CUSTOM_OTA') {
                setCommandText('');
            }
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to queue command');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="card stack">
            <div className="card-row">
                <div>
                    <h3>Command / OTA Foundation</h3>
                    <p className="helper-text">Queue commands for {vehicleName || 'the selected vehicle'}. Dispatch to device firmware can be wired later.</p>
                </div>
                <span className="badge idle">Foundation</span>
            </div>

            <form className="stack" onSubmit={handleSubmit}>
                <div className="state-grid">
                    <label>
                        Command Type
                        <select value={commandType} onChange={(event) => setCommandType(event.target.value)}>
                            {presets.map((preset) => (
                                <option key={preset.code} value={preset.code}>{preset.code}</option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Command Notes
                        <input value={selectedPreset?.label || ''} readOnly />
                    </label>
                </div>

                {commandType === 'CUSTOM_OTA' ? (
                    <label>
                        Custom Command Text
                        <input
                            placeholder="Enter actual OTA command string"
                            value={commandText}
                            onChange={(event) => setCommandText(event.target.value)}
                            required
                        />
                    </label>
                ) : null}

                {error ? <div className="error-text">{error}</div> : null}

                <div className="card-row">
                    <small className="helper-text">Recommended: enable real dispatch only after device OTA/ACK format is finalized.</small>
                    <button className="primary-btn" disabled={submitting}>{submitting ? 'Queueing...' : 'Queue Command'}</button>
                </div>
            </form>

            <div className="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Requested</th>
                            <th>Type</th>
                            <th>Text</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {commands.length ? commands.map((command) => (
                            <tr key={command.id}>
                                <td>{formatDateTime(command.requested_at)}</td>
                                <td>{command.command_type}</td>
                                <td>{command.command_text || '—'}</td>
                                <td><span className={`badge ${statusClass(command.status)}`}>{command.status}</span></td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="4">No commands queued yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}