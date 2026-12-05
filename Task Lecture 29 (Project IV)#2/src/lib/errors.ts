import type { ApiErrorResponse } from "../shared/types.ts";

export class ApplicationError extends Error {
    statusCode: number;
    details?: unknown;
    
    constructor(statusCode: number, error: string, details?: unknown) {
        super(error);
        this.name = new.target.name;
        this.statusCode = statusCode;
        this.details = details;
    }

    toResponse(): ApiErrorResponse {
        if(this.details) {
            return { error: this.message, details: this.details };
        }

        return { error: this.message };
    }
}

export class UnauthorizedError extends ApplicationError {
    constructor(error: string) { super(401, error); }
}

export class ForbiddenError extends ApplicationError {
    constructor(error = "Forbidden") { super(403, error); }
}

export class NotFoundError extends ApplicationError {
    constructor(error: string) { super(404, error); }
}

export class ConflictError extends ApplicationError {
    constructor() { super(409, "Email is already registered"); }
}

export class ValidationError extends ApplicationError {
    constructor(error: string, details?: unknown) { super(422, error, details); }
}