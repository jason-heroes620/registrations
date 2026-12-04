import { SVGAttributes } from 'react';

export default function ApplicationLogo(props: SVGAttributes<SVGElement>) {
    const img = '/images/BonBon-Logo.png';
    return (
        <img className="w-10 h-10" src={img} alt="BonBon" />
    );
}
