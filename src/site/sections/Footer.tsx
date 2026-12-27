import HalftoneWordmarkFooter from '../../components/ui/halftone-wordmark-footer';

const palette = { background: '#9cc3f5', ink: '#101827', warm: '#c2264f' };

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
    <div className="foot" data-tone="sky">
      <HalftoneWordmarkFooter
        wordmark="faraz"
        note="hand-built in dhaka"
        palette={palette}
        grain={0}
        height="calc(17rem + 37vw)"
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
