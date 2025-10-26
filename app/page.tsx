import InstagramForm from '../components/InstagramForm';

export default function Page() {
  return (
    <main>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Instagram Video Automator</h1>
      <p style={{ opacity: 0.8, marginBottom: 24 }}>
        Upload a video, add a caption, and publish to Instagram via the Graph API.
      </p>
      <InstagramForm />
    </main>
  );
}
