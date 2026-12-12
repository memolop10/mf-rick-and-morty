// Type declarations for the federated modules the shell consumes.
// The props contracts live in @rm/shared so host and remotes stay in sync.

declare module 'mfCharacters/CharactersApp' {
  import type { ComponentType } from 'react';
  import type { CharactersAppProps } from '@rm/shared';
  const CharactersApp: ComponentType<CharactersAppProps>;
  export default CharactersApp;
}

declare module 'mfCharacterDetail/CharacterDetailApp' {
  import type { ComponentType } from 'react';
  import type { CharacterDetailAppProps } from '@rm/shared';
  const CharacterDetailApp: ComponentType<CharacterDetailAppProps>;
  export default CharacterDetailApp;
}
