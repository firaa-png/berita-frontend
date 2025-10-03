import HalamanEditClient from '../HalamanEditClient';

export default function Page({ params }) {
  // params is a server-side prop; unwrap here and pass plain id to client component
  const id = params && params.id;
  return <HalamanEditClient id={id} />;
}
