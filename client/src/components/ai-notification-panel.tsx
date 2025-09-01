import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Send, Bot, Users, GraduationCap, User } from 'lucide-react';

export function AiNotificationPanel() {
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetUserTypes, setTargetUserTypes] = useState<string[]>([]);
  const [notificationType, setNotificationType] = useState('ai_recommendation');
  const { toast } = useToast();

  const userTypes = [
    { value: 'student', label: '재학생', icon: User },
    { value: 'graduate', label: '졸업생', icon: GraduationCap },
    { value: 'teacher', label: '교사', icon: User },
    { value: 'company', label: '기업', icon: Users }
  ];

  const notificationTypes = [
    { value: 'ai_recommendation', label: 'AI 맞춤 추천' },
    { value: 'job', label: '채용 정보' },
    { value: 'education', label: '교육 프로그램' },
    { value: 'event', label: '행사 알림' },
    { value: 'system', label: '시스템 공지' }
  ];

  const handleUserTypeToggle = (userType: string) => {
    setTargetUserTypes(prev => 
      prev.includes(userType) 
        ? prev.filter(type => type !== userType)
        : [...prev, userType]
    );
  };

  const handleSendNotification = async () => {
    if (!title || !content || targetUserTypes.length === 0) {
      toast({
        title: '입력 확인',
        description: '제목, 내용, 대상 사용자를 모두 선택해주세요.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('/api/admin/send-ai-notifications', 'POST', {
        notificationType,
        targetUserTypes,
        title,
        content
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: '알림 전송 완료',
          description: result.message,
        });
        // 폼 초기화
        setTitle('');
        setContent('');
        setTargetUserTypes([]);
        setNotificationType('ai_recommendation');
      } else {
        throw new Error('Failed to send notifications');
      }
    } catch (error) {
      console.error('알림 전송 실패:', error);
      toast({
        title: '전송 실패',
        description: '알림 전송 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const presetNotifications = [
    {
      title: '오전 10시 정기 알림',
      content: '새로운 취업 기회와 교육 프로그램을 확인해보세요!',
      targets: ['graduate', 'student']
    },
    {
      title: '오후 5시 정기 알림', 
      content: '오늘의 맞춤 추천 콘텐츠를 놓치지 마세요!',
      targets: ['graduate', 'student']
    },
    {
      title: '신규 채용공고 알림',
      content: '관심 분야의 새로운 채용공고가 등록되었습니다.',
      targets: ['graduate']
    }
  ];

  const usePreset = (preset: typeof presetNotifications[0]) => {
    setTitle(preset.title);
    setContent(preset.content);
    setTargetUserTypes(preset.targets);
    setNotificationType('ai_recommendation');
  };

  return (
    <Card data-testid="ai-notification-panel">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Bot className="w-5 h-5 mr-2 text-blue-600" />
          AI 알림 시스템
        </CardTitle>
        <CardDescription>
          졸업생과 재학생에게 맞춤형 알림을 전송합니다. (정기 알림: 오전 10시, 오후 5시)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="notification-type">알림 유형</Label>
          <Select value={notificationType} onValueChange={setNotificationType}>
            <SelectTrigger data-testid="select-notification-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {notificationTypes.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="title">제목</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="알림 제목을 입력하세요"
            data-testid="input-title"
          />
        </div>

        <div>
          <Label htmlFor="content">내용</Label>
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="알림 내용을 입력하세요"
            rows={3}
            data-testid="textarea-content"
          />
        </div>

        <div>
          <Label>대상 사용자</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {userTypes.map(userType => {
              const isSelected = targetUserTypes.includes(userType.value);
              return (
                <div
                  key={userType.value}
                  onClick={() => handleUserTypeToggle(userType.value)}
                  className={`flex items-center p-2 rounded-lg border cursor-pointer transition-colors ${
                    isSelected 
                      ? 'bg-blue-50 border-blue-200' 
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                  data-testid={`user-type-${userType.value}`}
                >
                  <Checkbox 
                    checked={isSelected}
                    className="mr-2"
                  />
                  <userType.icon className="w-4 h-4 mr-2" />
                  <span className="text-sm">{userType.label}</span>
                </div>
              );
            })}
          </div>
          {targetUserTypes.length > 0 && (
            <div className="flex gap-1 mt-2">
              {targetUserTypes.map(type => (
                <Badge key={type} variant="secondary">
                  {userTypes.find(ut => ut.value === type)?.label}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="border-t pt-4">
          <h4 className="font-medium mb-2">빠른 설정</h4>
          <div className="grid grid-cols-1 gap-2">
            {presetNotifications.map((preset, index) => (
              <Button
                key={index}
                onClick={() => usePreset(preset)}
                variant="outline"
                size="sm"
                className="text-left justify-start"
                data-testid={`preset-${index}`}
              >
                <span className="truncate">{preset.title}</span>
              </Button>
            ))}
          </div>
        </div>

        <Button 
          onClick={handleSendNotification}
          disabled={isLoading || targetUserTypes.length === 0}
          className="w-full"
          data-testid="button-send-notification"
        >
          <Send className="w-4 h-4 mr-2" />
          {isLoading ? '전송 중...' : '알림 전송'}
        </Button>
      </CardContent>
    </Card>
  );
}