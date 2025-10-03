import { useMemo } from "react";

interface PerformanceRadarProps {
  scores: Record<string, number>;
  classAverage?: Record<string, number>;
  width?: number;
  height?: number;
}

export function PerformanceRadar({ 
  scores, 
  classAverage = {},
  width = 400, 
  height = 400 
}: PerformanceRadarProps) {
  const domains = Object.keys(scores);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 40;

  const gridCircles = useMemo(() => {
    return [0.2, 0.4, 0.6, 0.8, 1.0].map(scale => ({
      r: radius * scale,
      strokeDasharray: scale === 1.0 ? "none" : "2,2"
    }));
  }, [radius]);

  const axisLines = useMemo(() => {
    return domains.map((domain, index) => {
      const angle = (index * 2 * Math.PI) / domains.length - Math.PI / 2;
      const x2 = centerX + Math.cos(angle) * radius;
      const y2 = centerY + Math.sin(angle) * radius;
      return { x2, y2, angle, domain };
    });
  }, [domains, centerX, centerY, radius]);

  const dataPoints = useMemo(() => {
    return domains.map((domain, index) => {
      const score = scores[domain] || 0;
      const angle = (index * 2 * Math.PI) / domains.length - Math.PI / 2;
      const distance = (score / 100) * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;
      return { x, y, score, domain };
    });
  }, [domains, scores, centerX, centerY, radius]);

  const classAveragePoints = useMemo(() => {
    return domains.map((domain, index) => {
      const score = classAverage[domain] || 0;
      const angle = (index * 2 * Math.PI) / domains.length - Math.PI / 2;
      const distance = (score / 100) * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;
      return { x, y, score, domain };
    });
  }, [domains, classAverage, centerX, centerY, radius]);

  const polygonPoints = dataPoints.map(point => `${point.x},${point.y}`).join(" ");
  const classAveragePolygonPoints = classAveragePoints.map(point => `${point.x},${point.y}`).join(" ");

  const labels = axisLines.map((line, index) => {
    const labelDistance = radius + 20;
    const x = centerX + Math.cos(line.angle) * labelDistance;
    const y = centerY + Math.sin(line.angle) * labelDistance;
    const domain = domains[index];
    const score = scores[domain] || 0;
    
    // Get readable label
    const readableLabel = domain
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace('Dx', 'Diagnosis')
      .trim();

    return {
      x,
      y,
      text: `${readableLabel} (${score}%)`,
      anchor: x > centerX ? "start" : x < centerX ? "end" : "middle"
    };
  });

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" data-testid="performance-radar-chart">
        {/* Grid circles */}
        {gridCircles.map((circle, index) => (
          <circle
            key={index}
            cx={centerX}
            cy={centerY}
            r={circle.r}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="1"
            strokeDasharray={circle.strokeDasharray}
          />
        ))}

        {/* Axis lines */}
        {axisLines.map((line, index) => (
          <line
            key={index}
            x1={centerX}
            y1={centerY}
            x2={line.x2}
            y2={line.y2}
            stroke="hsl(var(--border))"
            strokeWidth="1"
          />
        ))}

        {/* Class average polygon (if provided) */}
        {Object.keys(classAverage).length > 0 && (
          <polygon
            points={classAveragePolygonPoints}
            fill="hsl(var(--muted) / 0.3)"
            stroke="hsl(var(--muted))"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
        )}

        {/* Performance polygon */}
        <polygon
          points={polygonPoints}
          fill="hsl(var(--primary) / 0.2)"
          stroke="hsl(var(--primary))"
          strokeWidth="2"
        />

        {/* Data points */}
        {dataPoints.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="4"
            fill="hsl(var(--primary))"
            data-testid={`radar-point-${point.domain}`}
          />
        ))}

        {/* Labels */}
        {labels.map((label, index) => (
          <text
            key={index}
            x={label.x}
            y={label.y}
            textAnchor={label.anchor}
            className="text-xs fill-muted-foreground"
            data-testid={`radar-label-${domains[index]}`}
          >
            {label.text}
          </text>
        ))}

        {/* Score scale labels */}
        {[20, 40, 60, 80, 100].map(score => (
          <text
            key={score}
            x={centerX + 5}
            y={centerY - (score / 100) * radius + 3}
            className="text-xs fill-muted-foreground"
            textAnchor="start"
          >
            {score}%
          </text>
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-4 flex justify-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">Your Performance</span>
        </div>
        {Object.keys(classAverage).length > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-muted border-2 border-dashed border-muted" />
            <span className="text-muted-foreground">Class Average</span>
          </div>
        )}
      </div>
    </div>
  );
}
