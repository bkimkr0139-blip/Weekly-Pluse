
import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText, Calendar, Edit, Download, Trash2, Archive, ArchiveRestore } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { ko } from "date-fns/locale";

const statusMap = {
  draft: { label: "임시 저장", color: "bg-amber-100 text-amber-700" },
  submitted: { label: "제출 완료", color: "bg-blue-100 text-blue-700" },
  confirmed: { label: "확정", color: "bg-emerald-100 text-emerald-700" }
};

export default function ReportCard({ report, onEdit, onDelete, onArchive, onRestore, isSelected, onSelect, isArchived }) {
  const getFormattedDate = () => {
    try {
      if (!report.report_date) return "날짜 없음";
      const date = parseISO(report.report_date);
      if (!isValid(date)) return report.report_date;
      return format(date, 'yyyy년 MM월 dd일', { locale: ko });
    } catch (error) {
      return report.report_date || "날짜 없음";
    }
  };

  const getAuthorName = () => {
    if (!report.created_by) return "";
    return report.created_by.split('@')[0];
  };

  const handleDownloadAttachment = (url, index) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `첨부파일_${index + 1}`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="hover:shadow-xl transition-all bg-white rounded-xl sm:rounded-2xl overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      <CardHeader className="flex flex-row items-start justify-between pb-3 sm:pb-4 pt-4 sm:pt-6 px-4 sm:px-6">
        <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
          {!isArchived && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={onSelect}
              className="mt-1 flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-slate-900 text-base sm:text-lg truncate">{report.team}</h3>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-slate-400 flex-shrink-0" />
              <span className="text-xs sm:text-sm text-slate-600 truncate">{getFormattedDate()}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <Badge className={`${statusMap[report.status].color} rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs whitespace-nowrap`}>
            {statusMap[report.status].label}
          </Badge>
          {isArchived ? (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRestore(report.id)}
                className="hover:bg-green-50 hover:text-green-600 h-8 w-8 sm:h-auto sm:w-auto"
                title="복원"
              >
                <ArchiveRestore className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(report.id)}
                className="hover:bg-red-50 hover:text-red-600 h-8 w-8 sm:h-auto sm:w-auto"
              >
                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
            </>
          ) : (
            <>
              {report.status !== "confirmed" && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(report)}
                  className="hover:bg-blue-50 hover:text-blue-600 h-8 w-8 sm:h-auto sm:w-auto"
                >
                  <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Button>
              )}
              {(report.status === "submitted" || report.status === "confirmed") && onArchive && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onArchive(report.id)}
                  className="hover:bg-amber-50 hover:text-amber-600 h-8 w-8 sm:h-auto sm:w-auto"
                  title="보관"
                >
                  <Archive className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(report.id)}
                className="hover:bg-red-50 hover:text-red-600 h-8 w-8 sm:h-auto sm:w-auto"
              >
                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Button>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6 pb-4 sm:pb-6">
        <div className="p-3 sm:p-4 bg-green-50 rounded-xl">
          <h4 className="text-xs sm:text-sm font-bold text-slate-700 mb-1.5 sm:mb-2">완료 업무</h4>
          <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-wrap break-words">{report.completed_tasks}</p>
        </div>
        <div className="p-3 sm:p-4 bg-blue-50 rounded-xl">
          <h4 className="text-xs sm:text-sm font-bold text-slate-700 mb-1.5 sm:mb-2">예정 업무</h4>
          <p className="text-xs sm:text-sm text-slate-600 whitespace-pre-wrap break-words">{report.planned_tasks}</p>
        </div>
        {report.attachments?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {report.attachments.map((url, index) => (
              <button
                key={index}
                onClick={() => handleDownloadAttachment(url, index)}
                className="text-[10px] sm:text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 px-2 sm:px-3 py-1 bg-blue-50 rounded-lg"
              >
                <Download className="w-3 h-3" />
                첨부 {index + 1}
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
