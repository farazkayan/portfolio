import HalftoneWordmarkFooter from '../../components/ui/halftone-wordmark-footer';

const palette = { background: '#101827', ink: '#9cc3f5', warm: '#f4a9bf' };

const columns = [
  {
    title: 'Work',
    links: [
      { label: 'SoundMesh', href: 'https://getsoundmesh.pages.dev' },
      { label: 'Avero', href: 'https://withavero.pages.dev/' },
      { label: 'Nexus', href: 'https://github.com/farazkayan/nexus-workflow-manager' },
      { label: 'Archive', href: '/projects' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Education', href: '#education' },
      { label: 'Ventures', href: '#ventures' },
      { label: 'Skills', href: '#skills' },
      { label: 'Hobbies', href: '#hobbies' },
      { label: 'Photography', href: '/photography' },
    ],
  },
];

export default function Footer() {
  return (
    <div className="foot" data-tone="ink">
      <HalftoneWordmarkFooter
        wordmark="faraz"
        note="hand-built in dhaka"
        palette={palette}
        grain={0}
        height="auto"
        crop={0.34}
        columns={columns}
        fontFamily='"Familjen Grotesk", system-ui, sans-serif'
        fontWeight={700}
        monoFamily='"Familjen Grotesk", system-ui, sans-serif'
      />
      <p className="foot-line">
        <span>© 2026 Faraz Kayan Haque</span> <span>Built because why not.</span>
      </p>
    </div>
  );
}
