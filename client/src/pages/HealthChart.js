
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./HealthChart.css";

function HealthChart() {
  const navigate = useNavigate();

  const [healthData, setHealthData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchHealthData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const res = await fetch(`${API_URL}/api/health`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.message || "Failed to fetch health records"
          );
        }

        const records = Array.isArray(data) ? data : [];

        const formatted = records
          .map((record) => {
            const bp = String(record.bloodPressure || "").match(
              /^(\d+)\s*\/\s*(\d+)$/
            );

            return {
              ...record,
              dateLabel: record.createdAt
                ? new Date(record.createdAt).toLocaleDateString("en-IN")
                : "Unknown",
              timestamp: record.createdAt
                ? new Date(record.createdAt).getTime()
                : 0,
              systolic: bp ? Number(bp[1]) : null,
              diastolic: bp ? Number(bp[2]) : null,
            };
          })
          .sort((a, b) => a.timestamp - b.timestamp);

        setHealthData(formatted);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHealthData();
  }, [API_URL, navigate]);

  const latest = healthData[healthData.length - 1];

  const chartConfig = [
    {
      title: "Heart Rate",
      subtitle: "Heart beats per minute",
      key: "heartRate",
      color: "#0d9488",
      unit: "bpm",
      icon: "♥",
    },
    {
      title: "Blood Sugar",
      subtitle: "Blood glucose measurements",
      key: "bloodSugar",
      color: "#5485d6",
      unit: "mg/dL",
      icon: "◉",
    },
    {
      title: "Body Temperature",
      subtitle: "Temperature measurements",
      key: "temperature",
      color: "#e49a45",
      unit: "°C",
      icon: "🌡",
    },
  ];

  const renderChart = (config) => (
    <div className="analytics-chart-card" key={config.key}>
      <div className="analytics-chart-heading">
        <div>
          <h3>{config.title}</h3>
          <p>{config.subtitle}</p>
        </div>

        <span
          className="analytics-chart-icon"
          style={{ color: config.color }}
        >
          {config.icon}
        </span>
      </div>

      <ResponsiveContainer width="100%" height={270}>
        <LineChart
          data={healthData}
          margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#edf1f2" />

          <XAxis
            dataKey="dateLabel"
            tick={{ fill: "#819196", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tick={{ fill: "#819196", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />

          <Tooltip
            formatter={(value) => [
              `${value} ${config.unit}`,
              config.title,
            ]}
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid #e5eeee",
              fontSize: "12px",
            }}
          />

          <Legend />

          <Line
            type="monotone"
            dataKey={config.key}
            stroke={config.color}
            strokeWidth={3}
            name={config.title}
            dot={{ r: 4, fill: config.color }}
            activeDot={{ r: 7 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">HEALTH INSIGHTS</span>
          <h1>Health Analytics</h1>
          <p>
            Visualize patient health measurements and track trends over time.
          </p>
        </div>

        <div className="analytics-heading-icon">↗</div>
      </div>

      {loading && (
        <div className="analytics-state">
          Loading health analytics...
        </div>
      )}

      {error && (
        <div className="analytics-state analytics-error">
          {error}
        </div>
      )}

      {!loading && !error && healthData.length === 0 && (
        <div className="analytics-state">
          <h3>No health records available</h3>
          <p>Add patient health records to view analytics.</p>
        </div>
      )}

      {!loading && !error && healthData.length > 0 && (
        <>
          <div className="analytics-summary">
            <div className="analytics-summary-card">
              <span className="analytics-summary-icon teal">♥</span>
              <div>
                <p>Latest Heart Rate</p>
                <h2>
                  {latest.heartRate} <small>bpm</small>
                </h2>
              </div>
            </div>

            <div className="analytics-summary-card">
              <span className="analytics-summary-icon blue">◉</span>
              <div>
                <p>Latest Blood Sugar</p>
                <h2>
                  {latest.bloodSugar} <small>mg/dL</small>
                </h2>
              </div>
            </div>

            <div className="analytics-summary-card">
              <span className="analytics-summary-icon orange">🌡</span>
              <div>
                <p>Latest Temperature</p>
                <h2>
                  {latest.temperature} <small>°C</small>
                </h2>
              </div>
            </div>

            <div className="analytics-summary-card">
              <span className="analytics-summary-icon purple">◤</span>
              <div>
                <p>Total Measurements</p>
                <h2>{healthData.length}</h2>
              </div>
            </div>
          </div>

          <div className="analytics-section-heading">
            <div>
              <h2>Health Trends</h2>
              <p>
                Historical measurements from recorded health data.
              </p>
            </div>

            <span className="analytics-record-count">
              {healthData.length} Records
            </span>
          </div>

          <div className="analytics-chart-grid">
            {chartConfig.map(renderChart)}
          </div>

          <div className="analytics-chart-card analytics-bp-card">
            <div className="analytics-chart-heading">
              <div>
                <h3>Blood Pressure Analysis</h3>
                <p>
                  Compare systolic and diastolic readings over time.
                </p>
              </div>

              <span className="analytics-chart-icon">♡</span>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={healthData}
                margin={{ top: 15, right: 20, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#edf1f2"
                />

                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: "#819196", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fill: "#819196", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [`${value} mmHg`]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5eeee",
                    fontSize: "12px",
                  }}
                />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="systolic"
                  stroke="#e16c6c"
                  strokeWidth={3}
                  name="Systolic"
                  dot={{ r: 4 }}
                  connectNulls
                />

                <Line
                  type="monotone"
                  dataKey="diastolic"
                  stroke="#5485d6"
                  strokeWidth={3}
                  name="Diastolic"
                  dot={{ r: 4 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="analytics-note">
            These charts display recorded measurements and are not a
            substitute for professional medical interpretation.
          </p>
        </>
      )}
    </div>
  );
}

export default HealthChart;
