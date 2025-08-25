'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { HelpCircle, ChevronDown, ChevronRight, Tag, Calendar, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

interface Question {
  _id: string
  question: string
  answer: string
  category: string
  tags: string[]
  createdAt: string
}

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchQuestions()
  }, [])

  const fetchQuestions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/questions')
      if (response.ok) {
        const data = await response.json()
        setQuestions(data)
      } else {
        toast.error('Failed to fetch questions')
      }
    } catch (error) {
      toast.error('Error fetching questions')
    } finally {
      setLoading(false)
    }
  }

  const toggleQuestion = (questionId: string) => {
    const newExpanded = new Set(expandedQuestions)
    if (newExpanded.has(questionId)) {
      newExpanded.delete(questionId)
    } else {
      newExpanded.add(questionId)
    }
    setExpandedQuestions(newExpanded)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const groupedQuestions = questions.reduce((acc, question) => {
    const category = question.category || 'General'
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(question)
    return acc
  }, {} as Record<string, Question[]>)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading questions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="mr-4">
                <ArrowLeft className="w-6 h-6 text-gray-600 hover:text-gray-900" />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Frequently Asked Questions</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <HelpCircle className="w-10 h-10 text-orange-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Find Answers to Common Questions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse through our comprehensive FAQ section to find answers to frequently 
            asked questions about careers, applications, and more.
          </p>
        </div>

        {/* Questions by Category */}
        {questions.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Questions Available</h3>
            <p className="text-gray-600">Check back later for new Q&A content!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedQuestions).map(([category, categoryQuestions]) => (
              <div key={category} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-6 py-4 border-b border-orange-100">
                  <h3 className="text-xl font-semibold text-gray-900">{category}</h3>
                  <p className="text-sm text-gray-600">{categoryQuestions.length} questions</p>
                </div>
                
                <div className="divide-y divide-gray-200">
                  {categoryQuestions.map((question) => (
                    <div key={question._id} className="p-6">
                      <button
                        onClick={() => toggleQuestion(question._id)}
                        className="w-full text-left flex items-start justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors duration-200"
                      >
                        <div className="flex-1">
                          <h4 className="text-lg font-medium text-gray-900 mb-2">
                            {question.question}
                          </h4>
                          
                          {/* Tags */}
                          {question.tags && question.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {question.tags.map((tag, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          {/* Date */}
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="w-4 h-4 mr-1" />
                            <span>Added {formatDate(question.createdAt)}</span>
                          </div>
                        </div>
                        
                        <div className="ml-4 flex-shrink-0">
                          {expandedQuestions.has(question._id) ? (
                            <ChevronDown className="w-5 h-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                          )}
                        </div>
                      </button>
                      
                      {/* Answer */}
                      {expandedQuestions.has(question._id) && (
                        <div className="mt-4 pl-2 border-l-4 border-orange-200">
                          <div className="prose prose-sm max-w-none">
                            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                              {question.answer}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-8 border border-orange-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Still Have Questions?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              If you couldn't find the answer you're looking for, feel free to reach out 
              to our support team. We're here to help!
            </p>
            <Link
              href="/"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors duration-200"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
