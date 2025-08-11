"use client" 
import {
    upload,
} from "@imagekit/next";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";

interface FileUploadProps{
    onSuccess:(res:any) => void,
    onProgress?:(progress:number)=>void,
    fileType?:"image" | "video",
}

const FileUpload = ({
    onSuccess,
    onProgress,
    fileType
}:FileUploadProps) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    //optional validation

    const validateFile = (file: File) => {
    if (fileType === "video") {
      if (!file.type.startsWith("video/")) {
        setError("Please upload a valid video file");
      }
    }
    if (file.size > 100 * 1024 * 1024) {  //more than 100 MB is not allowed
      setError("File size must be less than 100 MB");
    }
    return true;
  };

  const handleFileChange= async(e:React.ChangeEvent<HTMLInputElement>)=>{
    const file= e.target.files?.[0];

    if(!file || !validateFile(file))return;

    setUploading(true);
    setError(null)

    try {
        const authRes = await fetch("/api/auth/imagekit-auth");
        const auth= await authRes.json();

        const res=await upload({
            // Authentication parameters
            file,
            fileName: file.name, 
            publicKey:process.env.NEXT_PUBLIC_PUBLIC_KEY!,
            signature:auth.signature,
            expire:auth.expire,
            token:auth.token,
                // Progress callback to update upload progress state
                onProgress: (event) => {
                    if(event.lengthComputable && onProgress){
                        const percent = (event.loaded/event.total)*100;
                        onProgress(Math.round(percent))
                    }
                },
                
            });
        
        onSuccess(res);

    } catch (error) {
        console.error("Upload failed ", error)
    } finally{
        setUploading(false);
    }
  }

    return (
        <>
            
            <input 
            type="file"
            accept={fileType==="video"? "video/*" : "image/*"}
            onChange={handleFileChange}
              />
            {uploading && (
            <div className="flex items-center gap-2 text-sm text-primary">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Uploading...</span>
            </div>
            )}

            {error && <div className="text-error text-sm">{error}</div>}
            
        </>
    );
};

export default FileUpload;