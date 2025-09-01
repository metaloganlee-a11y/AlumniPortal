import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Bell, Users, MessageSquare, BarChart3, Settings, Plus, Edit, Trash2, Eye } from 'lucide-react';

interface PopupItem {
  id: string;
  type: 'notification' | 'alert' | 'action' | 'info';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: Date;
  actionRequired?: boolean;
}

export function AdminPopupSystem() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPopup, setSelectedPopup] = useState<PopupItem | null>(null);
  const [popups] = useState<PopupItem[]>([
    {
      id: '1',
      type: 'alert',
      title: '새로운 회원가입 요청',
      description: '5명의 졸업생이 새로 가입을 요청했습니다.',
      priority: 'high',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      actionRequired: true
    },
    {
      id: '2',
      type: 'notification',
      title: '시스템 업데이트 완료',
      description: '데이터베이스 최적화가 성공적으로 완료되었습니다.',
      priority: 'medium',
      timestamp: new Date(Date.now() - 30 * 60 * 1000)
    },
    {
      id: '3',
      type: 'action',
      title: '채용공고 승인 대기',
      description: '3개의 기업 채용공고가 승인을 기다리고 있습니다.',
      priority: 'urgent',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      actionRequired: true
    },
    {
      id: '4',
      type: 'info',
      title: '월간 통계 보고서 준비',
      description: '이번 달 플랫폼 사용 현황 보고서가 준비되었습니다.',
      priority: 'low',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000)
    }
  ]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'alert': return <Bell className="h-4 w-4" />;
      case 'notification': return <MessageSquare className="h-4 w-4" />;
      case 'action': return <Settings className="h-4 w-4" />;
      case 'info': return <BarChart3 className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (minutes < 60) {
      return `${minutes}분 전`;
    } else if (hours < 24) {
      return `${hours}시간 전`;
    } else {
      return timestamp.toLocaleDateString('ko-KR');
    }
  };

  const urgentPopups = popups.filter(p => p.priority === 'urgent' || p.actionRequired);

  return (
    <div className="space-y-4">
      {/* 긴급 알림 카드 */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg text-red-800">긴급 처리 필요</CardTitle>
            <Badge variant="destructive" className="animate-pulse">
              {urgentPopups.length}개
            </Badge>
          </div>
          <CardDescription className="text-red-700">
            즉시 처리가 필요한 항목들이 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => setIsOpen(true)}
            className="w-full bg-red-600 hover:bg-red-700"
            data-testid="button-open-popup-system"
          >
            <Bell className="mr-2 h-4 w-4" />
            알림 센터 열기
          </Button>
        </CardContent>
      </Card>

      {/* 최근 활동 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {popups.slice(0, 4).map((popup) => (
          <Card 
            key={popup.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              setSelectedPopup(popup);
              setIsOpen(true);
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  {getTypeIcon(popup.type)}
                  <Badge className={getPriorityColor(popup.priority)}>
                    {popup.priority}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatTimestamp(popup.timestamp)}
                </span>
              </div>
              <h4 className="font-medium mt-2 text-sm">{popup.title}</h4>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                {popup.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 팝업 다이얼로그 */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" aria-describedby="popup-system-description">
          <DialogHeader>
            <DialogTitle>관리자 알림 센터</DialogTitle>
            <DialogDescription id="popup-system-description">
              시스템 알림과 처리가 필요한 항목들을 관리할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* 선택된 팝업이 있으면 상세 보기 */}
            {selectedPopup && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-blue-800">선택된 알림</CardTitle>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedPopup(null)}
                    >
                      ✕
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-3 mb-3">
                    {getTypeIcon(selectedPopup.type)}
                    <Badge className={getPriorityColor(selectedPopup.priority)}>
                      {selectedPopup.priority}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {formatTimestamp(selectedPopup.timestamp)}
                    </span>
                  </div>
                  <h3 className="font-semibold mb-2">{selectedPopup.title}</h3>
                  <p className="text-muted-foreground mb-4">{selectedPopup.description}</p>
                  
                  {selectedPopup.actionRequired && (
                    <div className="flex space-x-2">
                      <Button size="sm" data-testid="button-view-details">
                        <Eye className="mr-2 h-4 w-4" />
                        상세보기
                      </Button>
                      <Button size="sm" variant="outline" data-testid="button-edit-item">
                        <Edit className="mr-2 h-4 w-4" />
                        수정
                      </Button>
                      <Button size="sm" variant="outline" data-testid="button-approve-item">
                        <Plus className="mr-2 h-4 w-4" />
                        승인
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 전체 알림 목록 */}
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">모든 알림</h3>
              {popups.map((popup) => (
                <Card 
                  key={popup.id}
                  className={`cursor-pointer transition-all ${
                    selectedPopup?.id === popup.id ? 'ring-2 ring-blue-500' : 'hover:shadow-sm'
                  }`}
                  onClick={() => setSelectedPopup(popup)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          {getTypeIcon(popup.type)}
                          <Badge className={getPriorityColor(popup.priority)}>
                            {popup.priority}
                          </Badge>
                          {popup.actionRequired && (
                            <Badge variant="outline" className="text-orange-600 border-orange-600">
                              처리필요
                            </Badge>
                          )}
                        </div>
                        <h4 className="font-medium">{popup.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {popup.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(popup.timestamp)}
                        </span>
                        <div className="flex space-x-1 mt-2">
                          <Button size="sm" variant="ghost" data-testid={`button-view-${popup.id}`}>
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" data-testid={`button-edit-${popup.id}`}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" data-testid={`button-delete-${popup.id}`}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}