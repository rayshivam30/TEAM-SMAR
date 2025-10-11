"use client"

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from '@/components/ui/use-toast';

interface Query {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
}

function NewComplaintContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryId = searchParams.get('queryId');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [query, setQuery] = useState<Query | null>(null);
  const [userQueries, setUserQueries] = useState<Query[]>([]);
  const [selectedQueryId, setSelectedQueryId] = useState<string>(queryId || 'none');
  const [loadingQuery, setLoadingQuery] = useState(!!queryId);
  const [loadingUserQueries, setLoadingUserQueries] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
  });

  // Fetch user queries for dropdown
  useEffect(() => {
    const fetchUserQueries = async () => {
      setLoadingUserQueries(true);
      try {
        const response = await fetch('/api/queries?scope=user');
        if (response.ok) {
          const data = await response.json();
          setUserQueries(data.queries || []);
        }
      } catch (error) {
        console.error('Failed to fetch user queries:', error);
      } finally {
        setLoadingUserQueries(false);
      }
    };

    fetchUserQueries();
  }, []);

  // Fetch specific query if queryId is provided
  useEffect(() => {
    if (queryId) {
      setLoadingQuery(true);
      fetch(`/api/queries/${queryId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.query) {
            setQuery(data.query);
            setSelectedQueryId(queryId);
            setFormData((prev) => ({
              ...prev,
              subject: `Complaint regarding Query: "${data.query.title}"`,
            }));
          }
        })
        .finally(() => setLoadingQuery(false));
    }
  }, [queryId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuerySelect = (queryId: string) => {
    setSelectedQueryId(queryId);
    if (queryId && queryId !== 'none') {
      const selectedQuery = userQueries.find(q => q.id === queryId);
      if (selectedQuery) {
        setQuery(selectedQuery);
        setFormData((prev) => ({
          ...prev,
          subject: `Complaint regarding Query: "${selectedQuery.title}"`,
        }));
      }
    } else {
      setQuery(null);
      setFormData((prev) => ({
        ...prev,
        subject: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = { 
        ...formData, 
        queryId: selectedQueryId && selectedQueryId !== 'none' ? selectedQueryId : undefined 
      };
      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to submit complaint');
      }

      toast({ title: 'Complaint submitted successfully' });
      router.push('/dashboard/voter/complaints');
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to submit', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingQuery) {
    return (
      <div className="container mx-auto p-6 max-w-3xl">
        <div className="mb-6">
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        
        <div className="border border-gray-200 rounded-lg p-6 animate-pulse">
          <div className="mb-6">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
          
          <div className="space-y-6">
            {/* Subject field skeleton */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
            
            {/* Description field skeleton */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-24 bg-gray-200 rounded"></div>
            </div>
            
            {/* Submit button skeleton */}
            <div className="h-10 bg-gray-200 rounded w-32 mt-6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-3xl">
      <div className="mb-6">
        <Link href="/dashboard/voter/my-queries" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to My Queries
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>File a Complaint</CardTitle>
          <CardDescription>
            {queryId ? 'You are filing a complaint for a declined query.' : 'Please provide details about your complaint.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {query && (
            <div className="mb-6 p-4 border rounded-lg bg-muted/50">
              <h4 className="font-semibold mb-2">Regarding Query:</h4>
              <p className="font-medium text-sm">{query.title}</p>
              <p className="text-xs text-muted-foreground">Submitted on: {new Date(query.createdAt).toLocaleDateString()}</p>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="query-select">Related Query (Optional)</Label>
              <Select value={selectedQueryId} onValueChange={handleQuerySelect} disabled={loadingUserQueries}>
                <SelectTrigger>
                  <SelectValue placeholder={loadingUserQueries ? "Loading queries..." : "Select a query to connect with this complaint"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No related query</SelectItem>
                  {userQueries.map((userQuery) => (
                    <SelectItem key={userQuery.id} value={userQuery.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{userQuery.title}</span>
                        <span className="text-xs text-muted-foreground">
                          {userQuery.status.replace('_', ' ')} • {new Date(userQuery.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                You can optionally connect this complaint to one of your submitted queries for better context.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input id="subject" name="subject" value={formData.subject} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" name="description" value={formData.description} onChange={handleChange} required rows={8} />
            </div>
            <div className="flex justify-end space-x-4 pt-4">
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Complaint'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewComplaintPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <NewComplaintContent />
    </Suspense>
  );
}
