import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DataVisualization = ({ fileInfo }) => {
  const [columns, setColumns] = useState([]);
  const [xAxis, setXAxis] = useState('');
  const [yAxis, setYAxis] = useState('');
  const [plotType, setPlotType] = useState('');
  const [plotOptions, setPlotOptions] = useState([]);
  const [plotImage, setPlotImage] = useState('');
  const [correlation, setCorrelation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCorrelation, setShowCorrelation] = useState(false);

  useEffect(() => {
    if (fileInfo?.columns) {
      setColumns(fileInfo.columns);
    }
  }, [fileInfo]);

  useEffect(() => {
    if (xAxis || yAxis) {
      getPlotOptions();
    }
  }, [xAxis, yAxis]);

  const getPlotOptions = async () => {
    if (!xAxis && !yAxis) return;

    try {
      const response = await axios.post('http://localhost:5000/api/plot-options', {
        x_axis: xAxis,
        y_axis: yAxis
      });
      setPlotOptions(response.data.options);
      setPlotType(''); // Reset plot type when axes change
    } catch (err) {
      console.error('Error getting plot options:', err);
      setPlotOptions([]);
    }
  };

  const generatePlot = async () => {
    if (!xAxis || !plotType) {
      setError('Please select at least X-axis and plot type');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post('http://localhost:5000/api/plot', {
        x_axis: xAxis,
        y_axis: yAxis,
        plot_type: plotType
      });

      setPlotImage(response.data.plot);
    } catch (err) {
      setError(err.response?.data?.error || 'Error generating plot');
    } finally {
      setLoading(false);
    }
  };

  const loadCorrelation = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get('http://localhost:5000/api/correlation');
      setCorrelation(response.data);
      setShowCorrelation(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Error loading correlation data');
    } finally {
      setLoading(false);
    }
  };

  const resetSelections = () => {
    setXAxis('');
    setYAxis('');
    setPlotType('');
    setPlotOptions([]);
    setPlotImage('');
    setError(null);
  };

  const getPlotTypeLabel = (type) => {
    const labels = {
      'scatter': '🔴 Scatter Plot',
      'line': '📈 Line Plot',
      'bar': '📊 Bar Chart',
      'histogram': '📉 Histogram',
      'box': '📦 Box Plot'
    };
    return labels[type] || type;
  };

  return (
    <div>
      {/* Controls Card */}
      <div className="card">
        <div className="card-header">
          <span className="card-icon">📈</span>
          <h2 className="card-title">Data Visualization</h2>
        </div>

        <div className="grid grid-2">
          <div>
            <h3 style={{ color: '#2d3748', marginBottom: '1rem' }}>📊 Plot Configuration</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>
                X-Axis Column:
              </label>
              <select
                className="form-select"
                value={xAxis}
                onChange={(e) => setXAxis(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">Select X-axis column...</option>
                {columns.map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>
                Y-Axis Column (Optional):
              </label>
              <select
                className="form-select"
                value={yAxis}
                onChange={(e) => setYAxis(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="">Select Y-axis column (optional)...</option>
                {columns.map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#4a5568' }}>
                Plot Type:
              </label>
              <select
                className="form-select"
                value={plotType}
                onChange={(e) => setPlotType(e.target.value)}
                disabled={plotOptions.length === 0}
                style={{ width: '100%' }}
              >
                <option value="">
                  {plotOptions.length === 0 ? 'Select axes first...' : 'Select plot type...'}
                </option>
                {plotOptions.map((option) => (
                  <option key={option} value={option}>
                    {getPlotTypeLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                onClick={generatePlot}
                disabled={!xAxis || !plotType || loading}
              >
                {loading ? 'Generating...' : '📊 Generate Plot'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={resetSelections}
              >
                🔄 Reset
              </button>
            </div>
          </div>

          <div>
            <h3 style={{ color: '#2d3748', marginBottom: '1rem' }}>🔥 Quick Actions</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button
                className="btn btn-primary"
                onClick={loadCorrelation}
                disabled={loading}
                style={{ width: '100%', padding: '1rem' }}
              >
                📊 Show Correlation Matrix & Heatmap
              </button>
              
              <button
                className="btn btn-secondary"
                onClick={() => setShowCorrelation(false)}
                style={{ width: '100%' }}
              >
                📈 Back to Custom Plots
              </button>
            </div>

            <div className="info-box" style={{ marginTop: '1rem' }}>
              <h4 style={{ color: '#2c5282', marginBottom: '0.5rem' }}>💡 Tips:</h4>
              <ul style={{ color: '#2c5282', fontSize: '0.9rem', lineHeight: '1.5' }}>
                <li>Select X-axis first to see available plot types</li>
                <li>Y-axis is optional for histograms and bar charts</li>
                <li>Plot types adapt based on data types</li>
                <li>Correlation matrix shows relationships between numeric columns</li>
              </ul>
            </div>
          </div>
        </div>

        {error && (
          <div className="error" style={{ marginTop: '1rem' }}>
            {error}
          </div>
        )}
      </div>

      {/* Plot Display Card */}
      {!showCorrelation && plotImage && (
        <div className="card">
          <div className="card-header">
            <span className="card-icon">📊</span>
            <h2 className="card-title">
              {getPlotTypeLabel(plotType)} - {xAxis}
              {yAxis && ` vs ${yAxis}`}
            </h2>
          </div>

          <div style={{ textAlign: 'center' }}>
            <img
              src={plotImage}
              alt="Generated Plot"
              style={{
                maxWidth: '100%',
                height: 'auto',
                borderRadius: '10px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}
            />
          </div>

          <div className="info-box" style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              <div><strong>📊 Plot Type:</strong> {getPlotTypeLabel(plotType)}</div>
              <div><strong>📈 X-Axis:</strong> {xAxis}</div>
              {yAxis && <div><strong>📉 Y-Axis:</strong> {yAxis}</div>}
            </div>
          </div>
        </div>
      )}

      {/* Correlation Display Card */}
      {showCorrelation && correlation && (
        <div className="card">
          <div className="card-header">
            <span className="card-icon">🔥</span>
            <h2 className="card-title">Correlation Matrix & Heatmap</h2>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <img
              src={correlation.heatmap}
              alt="Correlation Heatmap"
              style={{
                maxWidth: '100%',
                height: 'auto',
                borderRadius: '10px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}
            />
          </div>

          <h3 style={{ color: '#2d3748', marginBottom: '1rem' }}>📊 Correlation Matrix Values</h3>
          
          <div className="info-box">
            <p style={{ color: '#2c5282', marginBottom: '1rem' }}>
              Correlation values range from -1 to 1:
            </p>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', fontSize: '0.9rem' }}>
              <span><strong>🔴 Near 1:</strong> Strong positive correlation</span>
              <span><strong>🔵 Near -1:</strong> Strong negative correlation</span>
              <span><strong>⚪ Near 0:</strong> Weak/no correlation</span>
            </div>
          </div>

          <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Variable</th>
                  {Object.keys(correlation.correlation_matrix).map((col) => (
                    <th key={col} style={{ minWidth: '100px' }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(correlation.correlation_matrix).map(([row, values]) => (
                  <tr key={row}>
                    <td style={{ fontWeight: '600' }}>{row}</td>
                    {Object.entries(values).map(([col, value]) => (
                      <td
                        key={col}
                        style={{
                          backgroundColor: 
                            Math.abs(value) > 0.7 ? (value > 0 ? '#fed7d7' : '#bee3f8') :
                            Math.abs(value) > 0.3 ? '#f7fafc' : 'transparent',
                          fontWeight: Math.abs(value) > 0.7 ? '600' : 'normal',
                          color: Math.abs(value) > 0.7 ? (value > 0 ? '#c53030' : '#2c5282') : 'inherit'
                        }}
                      >
                        {typeof value === 'number' ? value.toFixed(3) : value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card">
          <div className="loading">
            <div className="spinner"></div>
            <p>
              {showCorrelation ? 'Generating correlation analysis...' : 'Generating visualization...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataVisualization;
