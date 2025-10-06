
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Calendar, Check, Edit2, Save, Download, Copy, CheckCheck, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { format, isValid, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

export default function SummaryCard({ summary, reports, onConfirm, onDownload, onArchive, onRestore, onDelete, isArchived }) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedSummary, setEditedSummary] = React.useState(summary.final_summary || summary.ai_summary);
  const [isCopied, setIsCopied] = React.useState(false);

  const handleConfirm = async () => {
    await onConfirm(summary.id, editedSummary);
    setIsEditing(false);
  };

  const handleCopyToClipboard = async () => {
    if (summary.status !== "confirmed") {
      alert("확정된 보고서만 복사할 수 있습니다.");
      return;
    }

    const textToCopy = `
【주간 업무 보고】

▣ 보고 기간: ${getFormattedDate()}
▣ 팀명: ${summary.team}
▣ 보고서 수: ${reports.length}개

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${summary.final_summary || summary.ai_summary}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

▣ 상세 보고 내역:

${reports.map((r, idx) => `
[${idx + 1}] ${r.team} - ${r.created_by}
작성일: ${getReportDate(r)}

■ 완료 업무:
${r.completed_tasks}

■ 예정 업무:
${r.planned_tasks}
${r.attachments?.length > 0 ? `\n첨부파일: ${r.attachments.length}개` : ''}
`).join('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')}
    `.trim();

    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("클립보드 복사 실패:", error);
    }
  };

  const getFormattedDate = () => {
    try {
      const dateValue = summary.report_date || summary.week;
      if (!dateValue) return "날짜 없음";
      
      if (typeof dateValue === 'string' && dateValue.includes('W')) {
        return dateValue;
      }
      
      const date = parseISO(dateValue);
      if (!isValid(date)) return String(dateValue); // Convert to string in case it's a non-string invalid date
      return format(date, 'yyyy년 MM월 dd일', { locale: ko });
    } catch (error) {
      return String(summary.report_date || summary.week || "날짜 없음");
    }
  };

  const getReportDate = (report) => {
    try {
      const dateValue = report.report_date || report.week;
      if (!dateValue) return "날짜 없음";
      
      if (typeof dateValue === 'string' && dateValue.includes('W')) {
        return dateValue;
      }
      
      const date = parseISO(dateValue);
      if (!isValid(date)) return String(dateValue); // Convert to string in case it's a non-string invalid date
      return format(date, 'yyyy년 MM월 dd일', { locale: ko });
    } catch (error) {
      return String(report.report_date || report.week || "날짜 없음");
    }
  };

  return (
    <Card className="bg-white border-slate-200/60 shadow-xl rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-300">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
      <CardHeader className="border-b border-slate-100/60 pt-8 px-8">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-md">
              <FileText className="w-7 h-7 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-2xl text-slate-900 font-bold">{summary.team}</CardTitle>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-600 font-medium">
                    {getFormattedDate()}
                  </span>
                </div>
                <span className="text-slate-400">•</span>
                <span className="text-sm text-slate-500 font-medium">{reports.length}개 보고서</span>
              </div>
            </div>
          </div>
          <Badge className={summary.status === "confirmed" 
            ? "bg-emerald-50 text-emerald-700 border-emerald-200 border px-4 py-1.5 rounded-full font-bold" 
            : "bg-amber-50 text-amber-700 border-amber-200 border px-4 py-1.5 rounded-full font-bold"
          }>
            {summary.status === "confirmed" ? "확정 완료" : "검토 중"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-8 space-y-8 px-8 pb-8">
        <div>
          <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
            AI 생성 요약
          </h4>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-200/60">
            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{summary.ai_summary}</p>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              최종 확정본
            </h4>
            <div className="flex gap-2">
              {summary.status === "confirmed" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyToClipboard}
                  className="hover:bg-blue-50 hover:text-blue-600 rounded-lg"
                >
                  {isCopied ? (
                    <>
                      <CheckCheck className="w-4 h-4 mr-1.5 text-green-600" />
                      <span className="text-green-600">복사됨!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1.5" />
                      전체 복사
                    </>
                  )}
                </Button>
              )}
              {summary.status !== "confirmed" && !isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="hover:bg-blue-50 hover:text-blue-600 rounded-lg"
                >
                  <Edit2 className="w-4 h-4 mr-1.5" />
                  수정
                </Button>
              )}
            </div>
          </div>
          {isEditing ? (
            <div className="space-y-4">
              <Textarea
                value={editedSummary}
                onChange={(e) => setEditedSummary(e.target.value)}
                className="min-h-48 border-slate-200 focus:border-blue-400 focus:ring-blue-400/20 rounded-xl resize-none"
              />
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  className="rounded-xl"
                >
                  취소
                </Button>
                <Button
                  size="sm"
                  onClick={handleConfirm}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/30 rounded-xl"
                >
                  <Save className="w-4 h-4 mr-1.5" />
                  저장
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200/60">
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {summary.final_summary || summary.ai_summary}
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
          <Button
            variant="outline"
            onClick={() => onDownload(summary, reports)}
            className="border-slate-300 hover:bg-slate-100 rounded-xl px-6"
          >
            <Download className="w-4 h-4 mr-2" />
            CSV 다운로드
          </Button>
          {isArchived ? (
            <>
              <Button
                onClick={() => onRestore(summary.id)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl px-6"
              >
                <ArchiveRestore className="w-4 h-4 mr-2" />
                복원하기
              </Button>
              <Button
                onClick={() => onDelete(summary.id)}
                variant="outline"
                className="border-red-300 text-red-600 hover:bg-red-50 rounded-xl px-6"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                삭제
              </Button>
            </>
          ) : (
            <>
              {summary.status === "confirmed" && onArchive && (
                <Button
                  onClick={() => onArchive(summary.id)}
                  variant="outline"
                  className="border-amber-300 text-amber-600 hover:bg-amber-50 rounded-xl px-6"
                >
                  <Archive className="w-4 h-4 mr-2" />
                  보관
                </Button>
              )}
              {summary.status === "confirmed" && onDelete && (
                <Button
                  onClick={() => onDelete(summary.id)}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 rounded-xl px-6"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  삭제
                </Button>
              )}
              {summary.status !== "confirmed" && !isEditing && (
                <Button
                  onClick={handleConfirm}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg shadow-emerald-500/30 rounded-xl px-8"
                >
                  <Check className="w-4 h-4 mr-2" />
                  확정하기
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
