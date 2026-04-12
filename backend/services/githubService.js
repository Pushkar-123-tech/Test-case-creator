
/**
 * Service to interact with GitHub APIs to fetch and aggregate codebase contexts.
 */
export async function scrapeGithubRepoContext(repoUrl) {
  try {
    // Basic extraction
    let urlParts = repoUrl.replace('https://github.com/', '').split('/');
    let owner = urlParts[0];
    let repo = urlParts[1].split('#')[0].split('?')[0];

    if (!owner || !repo) {
      throw new Error("Invalid GitHub URL format");
    }

    // Fetch repository default branch contents (using tree API)
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`;
    let response = await fetch(apiUrl);
    
    if (response.status === 404) {
      // fallback to master
      response = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/master?recursive=1`);
    }

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.tree) {
      throw new Error("No files found in repository");
    }

    // Prioritize source code files
    const validExtensions = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.go', '.rs'];
    let sourceFiles = data.tree.filter(file => 
      file.type === 'blob' && 
      validExtensions.some(ext => file.path.endsWith(ext)) &&
      !file.path.includes('node_modules') &&
      !file.path.includes('vendor') &&
      !file.path.includes('dist')
    ).sort((a, b) => a.path.length - b.path.length).slice(0, 5); // Limit to top 5 files for context size limits

    if (sourceFiles.length === 0) {
      return {
        repoName: `${owner}/${repo}`,
        codeContext: "No standard source code files identified. This might be a pure configuration or generic asset repository."
      };
    }

    let aggregatedCode = `// --- REPOSITORY: ${owner}/${repo} ---\n\n`;

    for (const file of sourceFiles) {
      try {
        const fileRes = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/master/${file.path}`);
        if(fileRes.ok) {
          aggregatedCode += `// File: ${file.path}\n`;
          let content = await fileRes.text();
          // Trim massive files
          if (content.length > 3000) content = content.substring(0, 3000) + "\n... [TRUNCATED] ...";
          aggregatedCode += content + "\n\n";
        }
      } catch(e) {
        // Skip fetch failures
      }
    }

    return {
      repoName: `${owner}/${repo}`,
      codeContext: aggregatedCode
    };

  } catch (error) {
    console.error("GitHub Scraping Error:", error);
    throw new Error(`Failed to read github context: ${error.message}`);
  }
}
