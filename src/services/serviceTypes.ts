export type ServiceMutation<T, TResult> = {
  data: T | null
  result: TResult
  error?: string
}
