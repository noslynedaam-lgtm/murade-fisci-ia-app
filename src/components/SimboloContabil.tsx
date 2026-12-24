import React from 'react';

/** Nome da marca, num lugar só: use esta constante em textos novos. */
export const NOME_MARCA = 'Rumvex';

interface SimboloContabilProps {
  tamanho?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  /** Mantido por compatibilidade: a arte nova já tem o próprio brilho. */
  comBrilho?: boolean;
}

const DIMENSOES = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10 sm:w-11 sm:h-11',
  lg: 'w-14 h-14',
  xl: 'w-16 h-16 sm:w-20 sm:h-20',
};

/** Símbolo "R" da marca Rumvex (public/simbolo-rumvex.png, arte do dono). O nome do componente é o antigo. */
export default function SimboloContabil({ tamanho = 'md', className = '' }: SimboloContabilProps) {
  return (
    <img
      src="/simbolo-rumvex.png?v=1"
      alt={`${NOME_MARCA} Fisco IA`}
      width={256}
      height={256}
      className={`inline-block shrink-0 select-none ${DIMENSOES[tamanho]} ${className}`}
    />
  );
}
