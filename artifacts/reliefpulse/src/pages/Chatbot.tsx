import { useState, useRef, useEffect } from "react";
import { 
  useGetChatHistory,
  useSendChatMessage
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bot, User, Send, Loader2, Zap } from "lucide-react";

// Generate a random session ID once per mount
const generateSessionId = () => Math.random().toString(36).substring(2, 15);

export default function Chatbot() {
  const { user } = useAuth();
  const [sessionId] = useState(generateSessionId());
  const [input, setInput] = useState("");
  
  const { data: history, refetch } = useGetChatHistory({ sessionId }, { query: { enabled: !!sessionId } });
  const sendMutation = useSendChatMessage();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    
    sendMutation.mutate({
      data: {
        message: text,
        sessionId,
        userId: user?.id
      }
    }, {
      onSuccess: () => {
        setInput("");
        refetch();
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const messages = history || [];

  return (
    <div className="p-6 h-[calc(100vh-theme(spacing.16))] flex flex-col">
      <div className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">AI Intelligence Agent</h1>
        <p className="text-muted-foreground">Emergency guidance, resource routing, and protocol assistance.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-primary/20 shadow-md">
        <CardHeader className="border-b bg-muted/30 py-3 px-4 flex flex-row items-center gap-3">
          <div className="p-2 bg-primary/20 text-primary rounded-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-lg">ReliefPulse Oracle</CardTitle>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-success"></span> Online and ready
            </p>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full p-4">
            <div className="space-y-6 pb-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground mt-10">
                  <Bot className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>How can I assist with your operations today?</p>
                  <div className="flex flex-wrap justify-center gap-2 mt-6">
                    <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => handleSend("What is the current status of Cyclone Alpha?")}>Status report on recent cyclone</Badge>
                    <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => handleSend("Which relief centers are near maximum capacity?")}>Check center capacity</Badge>
                    <Badge variant="outline" className="cursor-pointer hover:bg-muted" onClick={() => handleSend("I need to route medical supplies to Sector 4.")}>Route medical supplies</Badge>
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <Avatar className={`w-8 h-8 ${msg.role === 'ai' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <AvatarFallback>
                        {msg.role === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted/50 border text-foreground'
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
              {sendMutation.isPending && (
                <div className="flex gap-3">
                  <Avatar className="w-8 h-8 bg-primary text-primary-foreground">
                    <AvatarFallback><Bot className="w-4 h-4" /></AvatarFallback>
                  </Avatar>
                  <div className="bg-muted/50 border rounded-lg p-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        </CardContent>
        
        <CardFooter className="p-3 border-t bg-background flex gap-2">
          <Input 
            placeholder="Type your query or command..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sendMutation.isPending}
            className="flex-1"
          />
          <Button 
            onClick={() => handleSend(input)} 
            disabled={!input.trim() || sendMutation.isPending}
            size="icon"
          >
            {sendMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
