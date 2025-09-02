import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Upload, FileText, X } from "lucide-react";
import type { JobPosting } from "@shared/schema";

const applicationFormSchema = z.object({
  resumeId: z.string().optional(),
  coverLetter: z.string().min(100, "자기소개서는 최소 100자 이상 작성해주세요."),
  notes: z.string().optional(),
});

type ApplicationFormData = z.infer<typeof applicationFormSchema>;

interface JobApplicationFormProps {
  jobPosting: JobPosting;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface UploadedFile {
  name: string;
  url: string;
  type: string;
  size: number;
}

export function JobApplicationForm({ jobPosting, onSuccess, onCancel }: JobApplicationFormProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      coverLetter: "",
      notes: "",
    },
  });

  const submitApplication = useMutation({
    mutationFn: async (data: ApplicationFormData) => {
      return apiRequest(`/api/applications`, "POST", {
        ...data,
        jobPostingId: jobPosting.id,
        attachments: uploadedFiles,
      });
    },
    onSuccess: () => {
      toast({
        title: "지원서 제출 완료",
        description: "지원서가 성공적으로 제출되었습니다. 결과를 기다려 주세요.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "지원 실패",
        description: error.message || "지원서 제출 중 문제가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    try {
      for (const file of Array.from(files)) {
        // 파일 크기 제한 (10MB)
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "파일 크기 초과",
            description: `${file.name}의 크기가 10MB를 초과합니다.`,
            variant: "destructive",
          });
          continue;
        }

        // 허용된 파일 형식 검사
        const allowedTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'image/jpeg',
          'image/png',
          'image/gif'
        ];

        if (!allowedTypes.includes(file.type)) {
          toast({
            title: "지원하지 않는 파일 형식",
            description: `${file.name}의 파일 형식이 지원되지 않습니다.`,
            variant: "destructive",
          });
          continue;
        }

        // 여기서는 실제 파일 업로드 대신 시뮬레이션
        // 실제 구현에서는 서버로 파일을 업로드하고 URL을 받아야 함
        const mockUploadedFile: UploadedFile = {
          name: file.name,
          url: `/uploads/${Date.now()}-${file.name}`, // 실제로는 서버에서 받는 URL
          type: file.type,
          size: file.size,
        };

        setUploadedFiles(prev => [...prev, mockUploadedFile]);
      }
    } catch (error) {
      toast({
        title: "파일 업로드 실패",
        description: "파일 업로드 중 문제가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = (data: ApplicationFormData) => {
    submitApplication.mutate(data);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl">지원서 작성</CardTitle>
        <CardDescription>
          <strong>{jobPosting.title}</strong>에 지원하시겠습니까?
          <br />
          <span className="text-sm text-muted-foreground">
            회사: {jobPosting.companyId} • 위치: {jobPosting.location}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* 이력서 선택 */}
            <FormField
              control={form.control}
              name="resumeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>이력서 선택 (선택사항)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-resume">
                        <SelectValue placeholder="저장된 이력서 선택" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">이력서 없이 지원</SelectItem>
                      {/* 실제로는 사용자의 이력서 목록을 불러와야 함 */}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 자기소개서 */}
            <FormField
              control={form.control}
              name="coverLetter"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>자기소개서 *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="자신의 경험, 역량, 지원동기 등을 상세히 작성해주세요..."
                      className="min-h-[200px]"
                      data-testid="textarea-cover-letter"
                    />
                  </FormControl>
                  <div className="text-sm text-muted-foreground">
                    {field.value?.length || 0} / 최소 100자
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 첨부파일 업로드 */}
            <div className="space-y-4">
              <div>
                <FormLabel>첨부파일</FormLabel>
                <div className="mt-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <Upload className="w-4 h-4" />
                    <span className="text-sm">파일 선택</span>
                    <Input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={isUploading}
                      data-testid="input-file-upload"
                    />
                  </label>
                  <div className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, DOCX, JPG, PNG, GIF 파일만 업로드 가능 (최대 10MB)
                  </div>
                </div>
              </div>

              {/* 업로드된 파일 목록 */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      data-testid={`uploaded-file-${index}`}
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-500" />
                        <div>
                          <div className="text-sm font-medium">{file.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        data-testid={`button-remove-file-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 추가 메모 */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>추가 메모 (선택사항)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="추가로 전달하고 싶은 내용이 있으시면 작성해주세요..."
                      className="min-h-[100px]"
                      data-testid="textarea-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 제출 버튼 */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={submitApplication.isPending || isUploading}
                className="flex-1"
                data-testid="button-submit-application"
              >
                {submitApplication.isPending ? "제출 중..." : "지원서 제출"}
              </Button>
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  data-testid="button-cancel-application"
                >
                  취소
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}