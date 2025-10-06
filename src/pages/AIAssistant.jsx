import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Send, Sparkles, MessageSquare } from 'lucide-react'

const AIAssistant = () => {
  const [prompt, setPrompt] = useState('')
  const [response, setResponse] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [chatHistory, setChatHistory] = useState([])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setIsLoading(true)
    setError(null)

    // Add user message to chat history
    const userMessage = { role: 'user', content: prompt, timestamp: new Date() }
    setChatHistory(prev => [...prev, userMessage])

    try {
      // Note: This endpoint requires OpenAI API key to be configured on the server
      const response = await fetch('http://193.122.107.159:3001/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt })
      })

      const data = await response.json()
      
      if (response.ok) {
        const aiMessage = { role: 'assistant', content: data.response, timestamp: new Date() }
        setChatHistory(prev => [...prev, aiMessage])
        setResponse(data.response)
      } else {
        setError(data.error || 'Failed to get response from AI')
      }
    } catch (error) {
      console.error('AI chat error:', error)
      setError('Failed to communicate with AI service. Please ensure the API key is configured.')
    } finally {
      setIsLoading(false)
      setPrompt('')
    }
  }

  const clearChat = () => {
    setChatHistory([])
    setResponse('')
    setError(null)
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          AI Assistant
        </h1>
        <p className="text-muted-foreground mt-2">
          Get help with writing reports, analyzing tasks, and improving productivity
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Chat with AI
          </CardTitle>
          <CardDescription>
            Ask questions or request assistance with your reports
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Chat History */}
          {chatHistory.length > 0 && (
            <div className="space-y-4 max-h-96 overflow-y-auto p-4 bg-muted/30 rounded-lg">
              {chatHistory.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask me anything... For example: 'Help me write a professional summary for my weekly report' or 'Suggest improvements for my task list'"
              className="min-h-[120px] resize-none"
              disabled={isLoading}
            />
            
            <div className="flex gap-2 justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={clearChat}
                disabled={isLoading || chatHistory.length === 0}
              >
                Clear Chat
              </Button>
              <Button type="submit" disabled={isLoading || !prompt.trim()} className="gap-2">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Suggested Prompts */}
      <Card>
        <CardHeader>
          <CardTitle>Suggested Prompts</CardTitle>
          <CardDescription>Try these examples to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2">
            <Button
              variant="outline"
              className="justify-start text-left h-auto py-3"
              onClick={() => setPrompt('Help me write a professional summary of my completed tasks this week')}
            >
              <span className="text-sm">Help me write a professional summary of my completed tasks</span>
            </Button>
            <Button
              variant="outline"
              className="justify-start text-left h-auto py-3"
              onClick={() => setPrompt('Suggest ways to improve my task prioritization')}
            >
              <span className="text-sm">Suggest ways to improve my task prioritization</span>
            </Button>
            <Button
              variant="outline"
              className="justify-start text-left h-auto py-3"
              onClick={() => setPrompt('Help me identify potential risks in my planned tasks')}
            >
              <span className="text-sm">Help me identify potential risks in my planned tasks</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription className="text-sm">
          <strong>Note:</strong> This feature requires an OpenAI API key to be configured on the server.
          The AI assistant can help you draft reports, analyze tasks, and provide productivity suggestions.
        </AlertDescription>
      </Alert>
    </div>
  )
}

export default AIAssistant
