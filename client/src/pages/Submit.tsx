import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GameSubmissionForm } from "@/components/GameSubmissionForm";

export default function Submit() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4" data-testid="text-submit-title">
              Submit a Game
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Found an awesome game website? Share it with the gogobeans community! 
              We'll review your submission and add it to our collection.
            </p>
          </div>
          
          <GameSubmissionForm />
          
          <div className="mt-12 text-center">
            <p className="text-muted-foreground max-w-lg mx-auto">
              <strong>Submission Guidelines:</strong> Games should be free, browser-based, and appropriate for all audiences. 
              Submissions are reviewed manually and may take 24-48 hours to appear on the site.
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}