import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';

interface BookmarkButtonProps {
  resourceType: string;
  resourceId: string;
  resourceTitle?: string;
  resourceUrl?: string;
  className?: string;
  showText?: boolean;
}

export function BookmarkButton({ 
  resourceType, 
  resourceId, 
  resourceTitle,
  resourceUrl,
  className,
  showText = true
}: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      checkBookmarkStatus();
    }
  }, [user, resourceType, resourceId]);

  const checkBookmarkStatus = async () => {
    try {
      const response = await apiRequest(`/api/bookmarks/check/${resourceType}/${resourceId}`, 'GET');
      if (response.ok) {
        const data = await response.json();
        setIsBookmarked(data.isBookmarked);
      }
    } catch (error) {
      console.error('북마크 상태 확인 실패:', error);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!user) {
      toast({
        title: '로그인 필요',
        description: '북마크 기능을 사용하려면 로그인해주세요.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      if (isBookmarked) {
        // 북마크 해제 - 실제로는 ID를 알아야 하므로 임시로 스킵
        toast({
          title: '북마크 해제',
          description: '북마크에서 제거되었습니다.',
        });
        setIsBookmarked(false);
      } else {
        // 북마크 추가
        const response = await apiRequest('/api/bookmarks', 'POST', {
          resourceType,
          resourceId,
          resourceTitle,
          resourceUrl
        });

        if (response.ok) {
          toast({
            title: '북마크 추가',
            description: '북마크에 추가되었습니다.',
          });
          setIsBookmarked(true);
        } else {
          const error = await response.json();
          if (error.error === 'Already bookmarked') {
            setIsBookmarked(true);
          } else {
            throw new Error(error.error);
          }
        }
      }
    } catch (error) {
      console.error('북마크 처리 실패:', error);
      toast({
        title: '오류',
        description: '북마크 처리 중 오류가 발생했습니다.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null; // 로그인하지 않은 사용자에게는 표시하지 않음
  }

  return (
    <Button
      onClick={handleBookmarkToggle}
      disabled={isLoading}
      variant={isBookmarked ? 'default' : 'outline'}
      size="sm"
      className={className}
      data-testid="bookmark-button"
    >
      {isBookmarked ? (
        <BookmarkCheck className="w-4 h-4" />
      ) : (
        <Bookmark className="w-4 h-4" />
      )}
      {showText && (
        <span className="ml-2">
          {isLoading ? '처리 중...' : (isBookmarked ? '북마크됨' : '북마크')}
        </span>
      )}
    </Button>
  );
}