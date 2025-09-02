import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import Navigation from "@/components/navigation";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="w-full min-h-[calc(100vh-80px)] flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <h1 className="text-2xl font-bold text-gray-900">404 페이지를 찾을 수 없습니다</h1>
            </div>

            <p className="mt-4 text-sm text-gray-600">
              요청하신 페이지를 찾을 수 없습니다. URL을 확인해주세요.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
