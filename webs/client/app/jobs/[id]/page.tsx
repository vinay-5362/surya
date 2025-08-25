'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Briefcase, MapPin, Calendar, Tag, ArrowLeft, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'

interface Job {
  _id: string
  title: string
  shortDescription: string
  fullDescription: string
  tags: string[]
  location: string
  applyLink: string
  createdAt: string
}

export default function JobDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchJob(params.id as string)
    }
  }, [params.id])

  const fetchJob = async (jobId: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}`)
      if (response.ok) {
        const data = await response.json()
        setJob(data)
      } else {
        toast.error('Job not found')
        router.push('/jobs')
      }
    } catch (error) {
      toast.error('Error fetching job details')
      router.push('/jobs')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleApply = () => {
    if (job?.applyLink) {
      window.open(job.applyLink, '_blank')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job details...</p>
        </div>
      </div>
    )
  }

  if (!job) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/jobs" className="mr-4">
                <ArrowLeft className="w-6 h-6 text-gray-600 hover:text-gray-900" />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Job Details</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Job Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                {job.title}
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                {job.shortDescription}
              </p>
              
              {/* Job Meta */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-5 h-5 mr-2 text-primary-600" />
                  <span className="font-medium">Location:</span>
                  <span className="ml-2">{job.location}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="w-5 h-5 mr-2 text-primary-600" />
                  <span className="font-medium">Posted:</span>
                  <span className="ml-2">{formatDate(job.createdAt)}</span>
                </div>
              </div>

              {/* Tags */}
              {job.tags && job.tags.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <Tag className="w-5 h-5 mr-2 text-primary-600" />
                    <span className="font-medium text-gray-700">Skills & Technologies:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {job.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Apply Button */}
            <div className="ml-8">
              <button
                onClick={handleApply}
                className="inline-flex items-center px-6 py-3 border border-transparent text-lg font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200 shadow-lg"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Apply Now
              </button>
            </div>
          </div>
        </div>

        {/* Full Description */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Job Description</h3>
          <div className="prose prose-lg max-w-none">
            <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
              {job.fullDescription}
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Additional Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">Application Process</h4>
              <p className="text-gray-600">
                Click the "Apply Now" button above to be redirected to the official application page. 
                Make sure to have your resume and cover letter ready.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">What to Expect</h4>
              <p className="text-gray-600">
                After applying, you'll typically receive a confirmation email. The hiring team will 
                review your application and contact you if you're selected for an interview.
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Take the Next Step?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              This could be the opportunity you've been waiting for. Don't hesitate to apply 
              and take your career to new heights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleApply}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Apply Now
              </button>
              <Link
                href="/jobs"
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200"
              >
                View More Jobs
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
