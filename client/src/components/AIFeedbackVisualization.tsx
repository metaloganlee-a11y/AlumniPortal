import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  Target, 
  Award, 
  BarChart3, 
  PieChart as PieChartIcon,
  Activity,
  Zap,
  Brain
} from "lucide-react";

interface AIAnalysisData {
  score: number;
  analysisResult?: {
    sections?: {
      [key: string]: {
        score: number;
        feedback: string;
      };
    };
    strengths?: string[];
    improvements?: string[];
    keywords?: {
      present: string[];
      missing: string[];
    };
    industryMatch?: {
      targetIndustry: string;
      score: number;
      recommendations: string[];
    };
  };
  createdAt: string;
}

interface AIFeedbackVisualizationProps {
  analysisData: AIAnalysisData;
  compareData?: AIAnalysisData[];
  showAnimations?: boolean;
}

export function AIFeedbackVisualization({ 
  analysisData, 
  compareData = [], 
  showAnimations = true 
}: AIFeedbackVisualizationProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [visibleSections, setVisibleSections] = useState<string[]>([]);

  // Animate overall score
  useEffect(() => {
    if (showAnimations) {
      const timer = setTimeout(() => {
        setAnimatedScore(analysisData.score);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setAnimatedScore(analysisData.score);
    }
  }, [analysisData.score, showAnimations]);

  // Animate section visibility
  useEffect(() => {
    if (analysisData.analysisResult?.sections && showAnimations) {
      const sections = Object.keys(analysisData.analysisResult.sections);
      sections.forEach((section, index) => {
        setTimeout(() => {
          setVisibleSections(prev => [...prev, section]);
        }, index * 200);
      });
    } else if (analysisData.analysisResult?.sections) {
      setVisibleSections(Object.keys(analysisData.analysisResult.sections));
    }
  }, [analysisData.analysisResult?.sections, showAnimations]);

  // Prepare data for radar chart
  const radarData = analysisData.analysisResult?.sections ? 
    Object.entries(analysisData.analysisResult.sections).map(([section, data]) => ({
      section: getSectionDisplayName(section),
      score: data.score,
      fullMark: 100
    })) : [];

  // Prepare data for comparison chart
  const comparisonData = compareData.length > 0 ? 
    [...compareData, analysisData].map((data, index) => ({
      analysis: `분석 ${index + 1}`,
      score: data.score,
      date: new Date(data.createdAt).toLocaleDateString()
    })) : [];

  // Color scheme for scores
  const getScoreColor = (score: number) => {
    if (score >= 80) return "#10b981"; // green
    if (score >= 60) return "#f59e0b"; // yellow
    if (score >= 40) return "#f97316"; // orange
    return "#ef4444"; // red
  };

  // Prepare keyword visualization data
  const keywordData = analysisData.analysisResult?.keywords ? [
    {
      name: "포함된 키워드",
      value: analysisData.analysisResult.keywords.present.length,
      color: "#10b981"
    },
    {
      name: "누락된 키워드", 
      value: analysisData.analysisResult.keywords.missing.length,
      color: "#ef4444"
    }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Animated Overall Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            종합 점수 시각화
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Radial Progress */}
            <div className="flex flex-col items-center">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart 
                    cx="50%" 
                    cy="50%" 
                    innerRadius="60%" 
                    outerRadius="90%" 
                    data={[{ score: animatedScore, fill: getScoreColor(animatedScore) }]}
                  >
                    <RadialBar
                      dataKey="score"
                      cornerRadius={10}
                      fill={getScoreColor(animatedScore)}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <motion.div
                      className="text-4xl font-bold"
                      style={{ color: getScoreColor(animatedScore) }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: "spring" }}
                    >
                      {Math.round(animatedScore)}
                    </motion.div>
                    <div className="text-sm text-muted-foreground">/ 100점</div>
                  </div>
                </div>
              </div>
              <motion.div 
                className="mt-4 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
              >
                <Badge 
                  variant={animatedScore >= 80 ? "default" : animatedScore >= 60 ? "secondary" : "destructive"}
                  className="text-lg px-4 py-2"
                >
                  {animatedScore >= 80 ? "우수" : animatedScore >= 60 ? "양호" : animatedScore >= 40 ? "개선 필요" : "재작성 권장"}
                </Badge>
              </motion.div>
            </div>

            {/* Score Breakdown */}
            <div className="space-y-4">
              <h4 className="font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4" />
                점수 세부사항
              </h4>
              <div className="space-y-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm">전체 점수</span>
                    <span className="text-sm font-medium">{Math.round(animatedScore)}%</span>
                  </div>
                  <Progress 
                    value={animatedScore} 
                    className="h-2"
                    data-testid="progress-overall-score"
                  />
                </motion.div>
                
                {/* Performance indicators */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <motion.div 
                    className="text-center p-3 bg-green-50 rounded-lg"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.2 }}
                  >
                    <Award className="h-6 w-6 text-green-600 mx-auto mb-1" />
                    <div className="text-sm font-medium text-green-800">강점</div>
                    <div className="text-xs text-green-600">
                      {analysisData.analysisResult?.strengths?.length || 0}개 항목
                    </div>
                  </motion.div>
                  <motion.div 
                    className="text-center p-3 bg-orange-50 rounded-lg"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.4 }}
                  >
                    <Zap className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                    <div className="text-sm font-medium text-orange-800">개선사항</div>
                    <div className="text-xs text-orange-600">
                      {analysisData.analysisResult?.improvements?.length || 0}개 항목
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section Analysis Radar Chart */}
      {radarData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              섹션별 분석 레이더 차트
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="section" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar
                    name="점수"
                    dataKey="score"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Animated Section Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            섹션별 상세 점수
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <AnimatePresence>
              {analysisData.analysisResult?.sections && 
                Object.entries(analysisData.analysisResult.sections).map(([section, data], index) => (
                  visibleSections.includes(section) && (
                    <motion.div
                      key={section}
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border rounded-lg"
                      data-testid={`section-analysis-${section}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium">{getSectionDisplayName(section)}</h4>
                        <Badge 
                          variant={data.score >= 80 ? "default" : data.score >= 60 ? "secondary" : "destructive"}
                        >
                          {data.score}점
                        </Badge>
                      </div>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${data.score}%` }}
                        transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                        className="h-2 rounded-full mb-2"
                        style={{ backgroundColor: getScoreColor(data.score) }}
                      />
                      <p className="text-sm text-muted-foreground">{data.feedback}</p>
                    </motion.div>
                  )
                ))
              }
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>

      {/* Keywords Visualization */}
      {keywordData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              키워드 분석 시각화
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={keywordData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {keywordData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-green-700 mb-2">포함된 키워드</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisData.analysisResult?.keywords?.present.map((keyword, index) => (
                      <motion.div
                        key={keyword}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Badge variant="secondary" className="text-green-700 bg-green-100">
                          {keyword}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-red-700 mb-2">누락된 키워드</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisData.analysisResult?.keywords?.missing.map((keyword, index) => (
                      <motion.div
                        key={keyword}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                      >
                        <Badge variant="outline" className="text-red-700 border-red-300">
                          {keyword}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Comparison Chart */}
      {comparisonData.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              분석 비교 및 추이
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="analysis" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip 
                    formatter={(value, name) => [`${value}점`, "점수"]}
                    labelFormatter={(label) => `분석: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Helper function to get display names for sections
function getSectionDisplayName(section: string): string {
  const displayNames: { [key: string]: string } = {
    contact: "연락처",
    summary: "자기소개",
    experience: "경력사항",
    education: "학력",
    skills: "기술/스킬",
    projects: "프로젝트",
    achievements: "성과/수상"
  };
  return displayNames[section] || section;
}