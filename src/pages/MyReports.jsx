import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PlusCircle, FileText, Calendar, Send } from 'lucide-react'

const MyReports = () => {
  const navigate = useNavigate()
  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const currentUser = JSON.parse(localStorage.getItem('current_user'))
      if (!currentUser) {
        navigate('/login')
        return
      }

      const response = await fetch(`http://193.122.107.159:3001/api/reports`)
      if (response.ok) {
        const data = await response.json()
        // Filter reports by current user
        const userReports = data.filter(r => r.userId === currentUser.id)
        setReports(userReports)
      } else {
        throw new Error('Failed to load reports')
      }
    } catch (err) {
      console.error('Reports loading error:', err)
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: { label: 'Draft', variant: 'secondary' },
      submitted: { label: 'Submitted', variant: 'default' },
      reviewed: { label: 'Reviewed', variant: 'outline' }
    }
    
    const config = statusConfig[status] || statusConfig.draft
    
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-destructive">Error: {error}</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Reports</h1>
          <p className="text-muted-foreground">Manage your weekly reports</p>
        </div>
        <Button onClick={() => navigate('/create-report')} className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Create New Report
        </Button>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No reports yet</h3>
            <p className="text-muted-foreground mb-4">Get started by creating your first report</p>
            <Button onClick={() => navigate('/create-report')} className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Create Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {reports.map(report => (
            <Card key={report.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-xl">
                      {report.title || 'Untitled Report'}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(report.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </CardDescription>
                  </div>
                  {getStatusBadge(report.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {report.completedTasks && (
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Completed Tasks</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {report.completedTasks}
                      </p>
                    </div>
                  )}
                  {report.plannedTasks && (
                    <div>
                      <h4 className="font-semibold mb-2 text-sm">Planned Tasks</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {report.plannedTasks}
                      </p>
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(`/report/${report.id}`)}
                    >
                      View Details
                    </Button>
                    {report.status === 'draft' && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => navigate(`/report/edit/${report.id}`)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm"
                          className="gap-2"
                          onClick={() => {/* Handle submit */}}
                        >
                          <Send className="h-4 w-4" />
                          Submit
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyReports
