import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  HeartPulse,
  RotateCcw,
  TrendingUp,
  Zap,
} from "lucide-react";

const defaultDrivers = [
  {
    label: "Governance",
    attention: 55,
    impact:
      "Unclear decision rights, weak policies, and avoidable compliance risk.",
  },
  {
    label: "GenAI-enabled Tools",
    attention: 45,
    impact:
      "Tool sprawl, duplicated licenses, uneven quality, and unsafe adoption.",
  },
  {
    label: "Tech Infrastructure",
    attention: 50,
    impact:
      "Performance gaps, integration friction, downtime, and support burden.",
  },
  {
    label: "Data Integration",
    attention: 40,
    impact:
      "Siloed data, poor insights, manual workarounds, and unreliable outputs.",
  },
  {
    label: "Cybersecurity",
    attention: 65,
    impact:
      "Privacy exposure, account compromise, vendor risk, and incident response cost.",
  },
  {
    label: "Professional Learning",
    attention: 35,
    impact:
      "Low adoption, misuse, inconsistent practice, and increased support needs.",
  },
  {
    label: "Operational Function",
    attention: 45,
    impact:
      "Unclear workflows, change fatigue, hidden labor, and inefficient implementation.",
  },
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function riskColor(attention) {
  if (attention < 35) return "rgba(248, 113, 113, 0.95)";
  if (attention < 65) return "rgba(251, 191, 36, 0.95)";
  return "rgba(52, 211, 153, 0.95)";
}

function riskLabel(attention) {
  if (attention < 35) return "Critical neglect";
  if (attention < 65) return "Growing cost";
  return "Tended";
}

export default function App() {
  const [drivers, setDrivers] = useState(defaultDrivers);
  const [showLabels, setShowLabels] = useState(true);

  const size = 700;
  const center = size / 2;
  const outerRadius = 255;
  const maxNeglectPull = 145;

  const points = useMemo(() => {
    return drivers.map((driver, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / drivers.length;
      const neglect = 100 - driver.attention;
      const x = center + Math.cos(angle) * outerRadius;
      const y = center + Math.sin(angle) * outerRadius;
      const labelX = center + Math.cos(angle) * (outerRadius + 58);
      const labelY = center + Math.sin(angle) * (outerRadius + 58);
      const pullDistance = (neglect / 100) * maxNeglectPull;
      const neglectX = center + Math.cos(angle) * pullDistance;
      const neglectY = center + Math.sin(angle) * pullDistance;

      return {
        ...driver,
        angle,
        neglect,
        x,
        y,
        labelX,
        labelY,
        neglectX,
        neglectY,
        color: riskColor(driver.attention),
        status: riskLabel(driver.attention),
      };
    });
  }, [drivers]);

  const system = useMemo(() => {
    const averageNeglect =
      points.reduce((sum, point) => sum + point.neglect, 0) / points.length;
    const criticalCount = points.filter((point) => point.attention < 35).length;
    const strainPenalty = criticalCount * 8;
    const costIndex = Math.round(100 + averageNeglect * 1.9 + strainPenalty);
    const organizationHealth = clamp(
      Math.round(100 - averageNeglect * 0.8 - strainPenalty),
      0,
      100
    );

    const vector = points.reduce(
      (acc, point) => {
        const normalizedNeglect = point.neglect / 100;
        acc.x += Math.cos(point.angle) * normalizedNeglect;
        acc.y += Math.sin(point.angle) * normalizedNeglect;
        return acc;
      },
      { x: 0, y: 0 }
    );

    const magnitude = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    const scaled = Math.min(magnitude * 45, 112);
    const angle = Math.atan2(vector.y, vector.x);
    const mostNeglected = [...points].sort((a, b) => b.neglect - a.neglect)[0];

    let message = "Stable: hidden costs are mostly contained.";
    if (averageNeglect >= 35) {
      message = "Strained: untended areas are creating avoidable cost and drag.";
    }
    if (averageNeglect >= 55 || criticalCount >= 2) {
      message =
        "At risk: the organization is absorbing compounding cost and operational harm.";
    }

    return {
      averageNeglect,
      criticalCount,
      costIndex,
      organizationHealth,
      x: center + Math.cos(angle) * scaled,
      y: center + Math.sin(angle) * scaled,
      strength: clamp(Math.round(magnitude * 28), 0, 100),
      mostNeglected,
      message,
      hubRadius: 66 + averageNeglect * 0.42,
    };
  }, [points]);

  const neglectPolygonPoints = points
    .map((point) => `${point.neglectX},${point.neglectY}`)
    .join(" ");

  const updateAttention = (index, value) => {
    setDrivers((current) =>
      current.map((driver, i) =>
        i === index ? { ...driver, attention: Number(value) } : driver
      )
    );
  };

  const updateLabel = (index, label) => {
    setDrivers((current) =>
      current.map((driver, i) => (i === index ? { ...driver, label } : driver))
    );
  };

  const reset = () => setDrivers(defaultDrivers);

  return (
    <main className="page">
      <section className="header">
        <div>
          <div className="eyebrow">
            <Zap size={16} />
            Interactive AI total cost model
          </div>
          <h1>AI Total Cost of Ownership</h1>
          <p>
            Each slider represents how well that cost driver is tended. When
            attention drops, neglect increases, the web stretches outward, the
            total cost index rises, and organizational health declines.
          </p>
        </div>

        <div className="headerActions">
          <button className="secondary" onClick={() => setShowLabels((v) => !v)}>
            {showLabels ? "Hide labels" : "Show labels"}
          </button>
          <button onClick={reset}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </section>

      <section className="grid">
        <article className="card graphicCard">
          <div className="graphicWrap">
            <svg viewBox={`0 0 ${size} ${size}`} className="graphic">
              <defs>
                <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(248, 113, 113, 0.9)" />
                  <stop offset="100%" stopColor="rgba(248, 113, 113, 0)" />
                </radialGradient>
                <filter id="softGlow">
                  <feGaussianBlur stdDeviation="7" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((level) => (
                <circle
                  key={level}
                  cx={center}
                  cy={center}
                  r={outerRadius * level}
                  fill="none"
                  stroke={
                    level >= 0.75
                      ? "rgba(248, 113, 113, 0.25)"
                      : "rgba(148, 163, 184, 0.18)"
                  }
                  strokeWidth="1.5"
                  strokeDasharray={level === 1 ? "6 8" : "0"}
                />
              ))}

              <text
                x={center}
                y={center - outerRadius - 12}
                textAnchor="middle"
                className="costWarning"
              >
                More neglect = higher total cost
              </text>

              {points.map((point, index) => (
                <g key={point.label + index}>
                  <line
                    x1={center}
                    y1={center}
                    x2={point.x}
                    y2={point.y}
                    stroke="rgba(226, 232, 240, 0.2)"
                    strokeWidth="2"
                  />
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="8"
                    fill="rgba(15, 23, 42, 0.95)"
                    stroke={point.color}
                    strokeWidth="2.5"
                  />
                </g>
              ))}

              <motion.polygon
                points={neglectPolygonPoints}
                fill="rgba(248, 113, 113, 0.16)"
                stroke="rgba(248, 113, 113, 0.85)"
                strokeWidth="3"
                filter="url(#softGlow)"
                animate={{ points: neglectPolygonPoints }}
                transition={{ type: "spring", stiffness: 80, damping: 18 }}
              />

              {points.map((point, index) => (
                <g key={`neglect-${index}`}>
                  <motion.line
                    x1={center}
                    y1={center}
                    x2={point.neglectX}
                    y2={point.neglectY}
                    stroke={point.color}
                    strokeWidth={Math.max(3, point.neglect / 12)}
                    strokeLinecap="round"
                    initial={false}
                    animate={{ x2: point.neglectX, y2: point.neglectY }}
                    transition={{ type: "spring", stiffness: 100, damping: 18 }}
                  />
                  <motion.circle
                    cx={point.neglectX}
                    cy={point.neglectY}
                    r={8 + point.neglect / 16}
                    fill={point.color}
                    initial={false}
                    animate={{ cx: point.neglectX, cy: point.neglectY }}
                    transition={{ type: "spring", stiffness: 100, damping: 18 }}
                  />
                </g>
              ))}

              <motion.circle
                cx={center}
                cy={center}
                r={system.hubRadius + 16}
                fill="url(#centerGlow)"
                initial={false}
                animate={{ r: system.hubRadius + 16 }}
                transition={{ type: "spring", stiffness: 80, damping: 18 }}
              />
              <motion.circle
                cx={center}
                cy={center}
                r={system.hubRadius}
                fill="rgba(15, 23, 42, 0.96)"
                stroke="rgba(226, 232, 240, 0.45)"
                strokeWidth="3"
                initial={false}
                animate={{ r: system.hubRadius }}
                transition={{ type: "spring", stiffness: 80, damping: 18 }}
              />

              <motion.circle
                cx={system.x}
                cy={system.y}
                r="18"
                fill="rgba(250, 250, 250, 0.96)"
                stroke="rgba(248, 113, 113, 1)"
                strokeWidth="5"
                filter="url(#softGlow)"
                initial={false}
                animate={{ cx: system.x, cy: system.y }}
                transition={{ type: "spring", stiffness: 80, damping: 16 }}
              />

              <text x={center} y={center - 36} textAnchor="middle" className="hubTitle">
                AI Total
              </text>
              <text x={center} y={center - 14} textAnchor="middle" className="hubTitle">
                Cost of
              </text>
              <text x={center} y={center + 8} textAnchor="middle" className="hubTitle">
                Ownership
              </text>
              <text x={center} y={center + 39} textAnchor="middle" className="hubIndex">
                Cost Index: {system.costIndex}
              </text>

              {showLabels &&
                points.map((point, index) => {
                  const anchor =
                    Math.cos(point.angle) > 0.25
                      ? "start"
                      : Math.cos(point.angle) < -0.25
                        ? "end"
                        : "middle";

                  return (
                    <g key={`label-${index}`}>
                      <text
                        x={point.labelX}
                        y={point.labelY}
                        textAnchor={anchor}
                        className="label"
                      >
                        {point.label}
                      </text>
                      <text
                        x={point.labelX}
                        y={point.labelY + 20}
                        textAnchor={anchor}
                        className="status"
                      >
                        {point.status} · {point.neglect}% neglect
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>
        </article>

        <aside className="side">
          <section className="card">
            <div className="cardHeader">
              <div>
                <h2>Organizational impact</h2>
                <p>Neglect compounds into cost, risk, and operational strain.</p>
              </div>
              <AlertTriangle className="redIcon" />
            </div>

            <div className="metrics">
              <div className="metric">
                <div className="metricLabel">
                  <TrendingUp size={16} /> Total Cost Index
                </div>
                <div className="metricNumber red">{system.costIndex}</div>
                <div className="metricNote">Baseline = 100</div>
              </div>
              <div className="metric">
                <div className="metricLabel">
                  <HeartPulse size={16} /> Org Health
                </div>
                <div className="metricNumber green">
                  {system.organizationHealth}%
                </div>
                <div className="metricNote">Falls as neglect rises</div>
              </div>
            </div>

            <div className="message">{system.message}</div>

            <div className="callout">
              <div className="calloutLabel">Most unattended driver</div>
              <div className="calloutTitle">{system.mostNeglected.label}</div>
              <p>{system.mostNeglected.impact}</p>
            </div>
          </section>

          <section className="card controls">
            <h2>Tend each cost driver</h2>
            <p>
              Move a slider left to show neglect. The farther left it goes, the
              more the total cost rises and the more the organization suffers.
            </p>

            {drivers.map((driver, index) => {
              const neglect = 100 - driver.attention;

              return (
                <div key={index} className="driver">
                  <div className="driverTop">
                    <input
                      value={driver.label}
                      onChange={(event) => updateLabel(index, event.target.value)}
                    />
                    <span>{driver.attention}% tended</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={driver.attention}
                    onChange={(event) => updateAttention(index, event.target.value)}
                  />

                  <div className="rangeLabels">
                    <span>Untended</span>
                    <span>Developing</span>
                    <span>Well tended</span>
                  </div>

                  <div className="impact">
                    <span>{driver.impact}</span>
                    <strong>{neglect}% neglect</strong>
                  </div>
                </div>
              );
            })}
          </section>
        </aside>
      </section>
    </main>
  );
}
