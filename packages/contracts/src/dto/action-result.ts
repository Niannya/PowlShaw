export type ActionResult<T> =
  | { readonly ok: true; readonly data: T }
  | {
      readonly ok: false;
      readonly error: {
        readonly code: string;
        readonly message: string;
        readonly fieldErrors?: Readonly<Record<string, readonly string[]>>;
      };
    };
