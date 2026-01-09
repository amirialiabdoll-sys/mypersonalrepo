'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { FileUp, FileCheck2, Loader2, X } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn, formatFileSize, simulateUpload } from '@/lib/utils';
import { Icons } from '@/components/Icons';
import { useApp } from '@/contexts/AppContext';
import { generateContentSummary } from '@/ai/flows/generate-content-summary';
import { generateDynamicQuizzes } from '@/ai/flows/generate-dynamic-quizzes';
import type { AnalysisResult } from '@/lib/types';


export function FileUploadClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { addAnalysisToHistory } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      toast({
        title: "File rejected",
        description: "Please upload a valid file (.txt, .pdf, .jpg, .png).",
        variant: 'destructive',
      });
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    multiple: false,
  });
  
  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    await simulateUpload(setUploadProgress);
    setIsUploading(false);
    setIsAnalyzing(true);
    
    try {
      // In a real app, we'd read file content here and pass it to the AI.
      // For this demo, we'll use placeholder content.
      const placeholderContent = `The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France. It is named after the engineer Gustave Eiffel, whose company designed and built the tower. Constructed from 1887 to 1889 as the entrance to the 1889 World's Fair, it was initially criticized by some of France's leading artists and intellectuals for its design, but it has become a global cultural icon of France and one of the most recognizable structures in the world. The tower is 330 metres (1,083 ft) tall, about the same height as an 81-storey building, and is the tallest structure in Paris.`;

      const summaryResult = await generateContentSummary(placeholderContent);
      const quizResult = await generateDynamicQuizzes({ content: placeholderContent });

      const newAnalysis: AnalysisResult = {
        id: Date.now().toString(),
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        summary: summaryResult.summary,
        quiz: quizResult,
        createdAt: new Date().toISOString(),
      };
      
      addAnalysisToHistory(newAnalysis);

      toast({
        title: "Analysis Complete",
        description: "Your content has been summarized and a quiz is ready.",
      });

      router.push(`/dashboard/analysis/${newAnalysis.id}`);

    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        title: "Analysis Failed",
        description: "Something went wrong while analyzing your content. Please try again.",
        variant: "destructive"
      });
      setIsAnalyzing(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    setIsAnalyzing(false);
  }

  const getFileIcon = () => {
    if (!file) return <FileUp className="h-16 w-16 text-muted-foreground" />;
    if (file.type.startsWith('image/')) return <Icons.fileImg className="h-12 w-12 text-primary" />;
    if (file.type === 'application/pdf') return <Icons.filePdf className="h-12 w-12 text-primary" />;
    return <Icons.fileTxt className="h-12 w-12 text-primary" />;
  }

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-8">
      <div className="text-center">
        <h1 className="font-headline text-3xl font-bold tracking-tight sm:text-4xl">
          Upload Your Content
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Drop a file to generate an AI-powered summary and quiz.
        </p>
      </div>

      <Card className="w-full max-w-2xl">
        <CardContent className="p-6">
          {!file ? (
            <div
              {...getRootProps()}
              className={cn(
                'flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary/80 transition-colors',
                isDragActive ? 'border-primary bg-primary/10' : 'border-border'
              )}
            >
              <input {...getInputProps()} />
              <FileUp className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 font-semibold text-foreground">
                {isDragActive ? 'Drop the file here...' : 'Drag & drop a file here, or click to select'}
              </p>
              <p className="text-sm text-muted-foreground">.txt, .pdf, .jpg, .png</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 border rounded-lg">
                {getFileIcon()}
                <div className="flex-1">
                  <p className="font-semibold truncate">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
                {(!isUploading && !isAnalyzing) && (
                    <Button variant="ghost" size="icon" onClick={removeFile}>
                        <X className="h-5 w-5" />
                    </Button>
                )}
              </div>
              
              {(isUploading || isAnalyzing) && (
                <div className="space-y-2">
                    <Progress value={isAnalyzing ? 100 : uploadProgress} className={isAnalyzing ? 'animate-pulse' : ''} />
                    <p className="text-sm text-center text-muted-foreground">
                        {isUploading && `Uploading... ${Math.round(uploadProgress)}%`}
                        {isAnalyzing && 'Analyzing content with AI...'}
                    </p>
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={isUploading || isAnalyzing}
                className="w-full font-bold text-base"
                size="lg"
              >
                {(isUploading || isAnalyzing) ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                    <FileCheck2 className="mr-2 h-5 w-5" />
                )}
                {isAnalyzing ? 'Analyzing...' : isUploading ? 'Uploading...' : 'Analyze & Quiz'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
