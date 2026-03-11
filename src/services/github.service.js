import axios from 'axios';

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Exchange OAuth code for access token
 */
export async function exchangeCodeForToken(code) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('GitHub OAuth credentials not configured');
  }

  try {
    const response = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: clientId,
        client_secret: clientSecret,
        code
      },
      {
        headers: {
          Accept: 'application/json'
        }
      }
    );

    if (response.data.error) {
      throw new Error(response.data.error_description || 'OAuth exchange failed');
    }

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`GitHub OAuth error: ${error.response.data.error_description || error.response.statusText}`);
    }
    throw error;
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(accessToken) {
  try {
    const response = await axios.get(`${GITHUB_API_BASE}/user`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json'
      }
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`GitHub API error: ${error.response.statusText}`);
    }
    throw error;
  }
}

/**
 * Get user repositories
 */
export async function getUserRepositories(accessToken) {
  try {
    const response = await axios.get(`${GITHUB_API_BASE}/user/repos`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json'
      },
      params: {
        sort: 'updated',
        per_page: 100
      }
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`GitHub API error: ${error.response.statusText}`);
    }
    throw error;
  }
}

/**
 * Get pull requests for a repository
 */
export async function getPullRequests(accessToken, owner, repo) {
  try {
    const response = await axios.get(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json'
        },
        params: {
          state: 'open',
          per_page: 100
        }
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`GitHub API error: ${error.response.statusText}`);
    }
    throw error;
  }
}

/**
 * Get PR diff
 */
export async function getPullRequestDiff(accessToken, owner, repo, prNumber) {
  try {
    const response = await axios.get(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls/${prNumber}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3.diff'
        }
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`GitHub API error: ${error.response.statusText}`);
    }
    throw error;
  }
}

/**
 * Post comment to PR
 */
export async function postPRComment(accessToken, owner, repo, prNumber, comment) {
  try {
    const response = await axios.post(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/pulls/${prNumber}/reviews`,
      {
        body: comment,
        event: 'COMMENT'
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json'
        }
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`GitHub API error: ${error.response.data.message || error.response.statusText}`);
    }
    throw error;
  }
}
