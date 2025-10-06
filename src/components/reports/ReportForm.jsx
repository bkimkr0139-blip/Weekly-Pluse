
import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, FileText, Save, Send, Loader2 } from "lucide-react";
import { UploadFile } from "@/api/integrations";
import { ReportTemplate } from "@/api/entities";
import { format } from "date-fns";

export default function ReportForm({ report, onSubmit, onCancel, isSubmitting }) {
  const [formData, setFormData] = React.useState({
    team: report?.team || "",
    report_date: report?.report_date || format(new Date(), 'yyyy-MM-dd'),
    completed_tasks: report?.completed_tasks || "",
    planned_tasks: report?.planned_tasks || "",
    attachments: report?.attachments || [],
    status: report?.status || "draft"
  });
  const [uploading, setUploading] = React.useState(false);
  const [templates, setTemplates] = React.useState([]);
  const [selectedTemplate, setSelectedTemplate] = React.useState("");

  React.useEffect(() => {
    const loadTemplates = async () => {
      try {
        const allTemplates = await ReportTemplate.list("-created_date");
        setTemplates(allTemplates);
        
        if (!report) {
          const defaultTemplate = allTemplates.find(t => t.is_default);
          if (defaultTemplate) {
            setFormData(prev => ({
              ...prev,
              completed_tasks: defaultTemplate.completed_tasks_template,
              planned_tasks: defaultTemplate.planned_tasks_template
            }));
            setSelectedTemplate(defaultTemplate.id);
          }
        }
      } catch (error) {
        console.error("템플릿 로드 실패:", error);
      }
    };

    loadTemplates();
  }, [report]);

  const handleTemplateChange = (templateId) => {
    setSelectedTemplate(templateId);
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setFormData(prev => ({
        ...prev,
        completed_tasks: template.completed_tasks_template,
        planned_tasks: template.planned_tasks_template
      }));
    } else if (templateId === "none") {
      setFormData(prev => ({
        ...prev,
        completed_tasks: "",
        planned_tasks: ""
      }));
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    setUploading(true);
    try {
      const uploadedUrls = await Promise.all(
        files.map(async (file) => {
          const { file_url } = await UploadFile({ file });
          return file_url;
        })
      );
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...uploadedUrls]
      }));
    } catch (error) {
      console.error("파일 업로드 실패:", error);
      alert("파일 업로드 중 오류가 발생했습니다.");
    }
    setUploading(false);
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (status) => {
    if (!formData.team.trim()) {
      alert("작성자를 입력해주세요."); // Changed from "팀명을 입력해주세요."
      return;
    }
    if (!formData.report_date) {
      alert("보고 날짜를 선택해주세요.");
      return;
    }
    if (!formData.completed_tasks.trim()) {
      alert("완료한 업무를 입력해주세요.");
      return;
    }
    if (!formData.planned_tasks.trim()) {
      alert("예정 업무를 입력해주세요.");
      return;
    }

    const submitData = {
      team: formData.team.trim(),
      report_date: formData.report_date,
      completed_tasks: formData.completed_tasks.trim(),
      planned_tasks: formData.planned_tasks.trim(),
      attachments: formData.attachments,
      status: status
    };
    
    onSubmit(submitData);
  };

  return (
    <Card className="border-none shadow-2xl bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      <CardHeader className="border-b pb-4 sm:pb-6 pt-6 sm:pt-8 px-4 sm:px-8">
        <CardTitle className="text-xl sm:text-2xl font-bold text-slate-900">
          {report ? '보고서 수정' : '새 보고서 작성'}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-6 sm:pt-8 px-4 sm:px-8 space-y-4 sm:space-y-6">
        {!report && templates.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="template" className="text-sm sm:text-base">템플릿 선택</Label>
            <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
              <SelectTrigger className="rounded-xl h-10 sm:h-auto text-sm sm:text-base">
                <SelectValue placeholder="템플릿을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">템플릿 없이 작성</SelectItem>
                {templates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name} {template.is_default && '(기본)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-2">
            <Label htmlFor="team" className="text-sm sm:text-base">작성자 <span className="text-red-500">*</span></Label>
            <Input
              id="team"
              value={formData.team}
              onChange={(e) => setFormData({ ...formData, team: e.target.value })}
              placeholder="예: 홍길동"
              className="rounded-xl h-10 sm:h-auto text-sm sm:text-base"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date" className="text-sm sm:text-base">보고 날짜 <span className="text-red-500">*</span></Label>
            <Input
              id="date"
              type="date"
              value={formData.report_date}
              onChange={(e) => setFormData({ ...formData, report_date: e.target.value })}
              className="rounded-xl h-10 sm:h-auto text-sm sm:text-base"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="completed" className="text-sm sm:text-base">완료한 업무 <span className="text-red-500">*</span></Label>
          <Textarea
            id="completed"
            value={formData.completed_tasks}
            onChange={(e) => setFormData({ ...formData, completed_tasks: e.target.value })}
            placeholder="이번 주에 완료한 업무를 작성해주세요..."
            className="min-h-32 sm:min-h-40 rounded-xl text-sm sm:text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="planned" className="text-sm sm:text-base">예정 업무 <span className="text-red-500">*</span></Label>
          <Textarea
            id="planned"
            value={formData.planned_tasks}
            onChange={(e) => setFormData({ ...formData, planned_tasks: e.target.value })}
            placeholder="다음 주에 진행할 업무를 작성해주세요..."
            className="min-h-32 sm:min-h-40 rounded-xl text-sm sm:text-base"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm sm:text-base">첨부 파일</Label>
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 sm:p-6 hover:border-blue-300 transition-colors">
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
              disabled={uploading}
            />
            <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-2">
                {uploading ? (
                  <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                )}
              </div>
              <span className="text-xs sm:text-sm text-slate-600">
                {uploading ? '업로드 중...' : '파일 선택'}
              </span>
            </label>
          </div>
          
          {formData.attachments.length > 0 && (
            <div className="space-y-2 mt-4">
              {formData.attachments.map((url, index) => (
                <div key={index} className="flex items-center justify-between p-2 sm:p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-xs sm:text-sm">첨부파일 {index + 1}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeAttachment(index)}
                    className="hover:bg-red-100 hover:text-red-600 h-8 w-8"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 pb-6 sm:pb-8 px-4 sm:px-8 border-t bg-slate-50/30">
        {onCancel && (
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl w-full sm:w-auto h-10 sm:h-auto text-sm sm:text-base"
          >
            취소
          </Button>
        )}
        <Button
          onClick={() => handleSubmit("draft")}
          disabled={isSubmitting}
          variant="outline"
          className="rounded-xl w-full sm:w-auto h-10 sm:h-auto text-sm sm:text-base"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          임시 저장
        </Button>
        <Button
          onClick={() => handleSubmit("submitted")}
          disabled={isSubmitting}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl w-full sm:w-auto h-10 sm:h-auto text-sm sm:text-base"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
          제출하기
        </Button>
      </CardFooter>
    </Card>
  );
}
